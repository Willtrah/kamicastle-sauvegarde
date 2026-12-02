"""Client REST borné. Les exceptions ne contiennent ni URL privée, ni en-têtes, ni réponse."""
import base64
import hashlib
import json
import re
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import build_opener, HTTPRedirectHandler, Request

class Unavailable(Exception):
    def __init__(self,status):
        self.status=status
        super().__init__("Lecture GitHub indisponible (%s)" % status)

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

class GitHub:
    def __init__(self, token, limit=350):
        self.token=token
        self.left=limit
        self.opener=build_opener(NoRedirect)

    def open(self,path,method="GET",body=None,accept="application/vnd.github+json"):
        if not path.startswith("/") or path.startswith("//") or "\n" in path or "\r" in path:
            raise ValueError("Chemin API invalide")
        if self.left<=0:
            raise Unavailable("budget")
        self.left-=1
        headers={"Accept":accept,"X-GitHub-Api-Version":"2026-03-10","User-Agent":"Kami-Nexus-Gardien/1"}
        if self.token:
            headers["Authorization"]="Bearer "+self.token
        data=None
        if body is not None:
            data=json.dumps(body).encode()
            headers["Content-Type"]="application/json"
        request=Request("https://api.github.com"+path,data=data,headers=headers,method=method)
        try:
            return self.opener.open(request,timeout=25)
        except HTTPError as exc:
            exc.close()
            raise Unavailable(exc.code) from None
        except (URLError,TimeoutError,OSError) as exc:
            raise Unavailable("transport") from None

    def request(self,path,method="GET",body=None):
        with self.open(path,method,body) as response:
            raw=response.read(12*1024*1024+1)
        if len(raw)>12*1024*1024:
            raise Unavailable("volume")
        try:
            return json.loads(raw) if raw else {}
        except (ValueError,UnicodeError):
            raise Unavailable("format") from None

    def get(self,path):
        return self.request(path)

    def pages(self,path,field=None):
        items=[]
        sep="&" if "?" in path else "?"
        for n in range(1,1001):
            data=self.get(f"{path}{sep}per_page=100&page={n}")
            page=data[field] if field else data
            if not isinstance(page,list):
                raise Unavailable("format")
            items.extend(page)
            if len(page)<100:
                return items
        raise Unavailable("pagination")

    def raw(self, repo, sha, limit):
        if not re.fullmatch(r"[a-f0-9]{40}",sha):
            raise Unavailable("objet")
        path=f"/repos/{repo}/git/blobs/{sha}"
        with self.open(path,accept="application/vnd.github.raw+json") as response:
            data=response.read(limit+1)
        if len(data)>limit:
            raise Unavailable("volume")
        if git_hash(data)!=sha:
            raise Unavailable("empreinte")
        return data

def git_hash(data):
    return hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()

def inventory(client,p):
    try:
        rows=client.pages("/user/repos?affiliation=owner,organization_member&visibility=all")
    except Unavailable as e:
        if e.status not in (401,403,404):
            raise
        rows=client.pages("/installation/repositories","repositories")
    return {r["name"]:r for r in rows if r["owner"]["login"].casefold()==p["owner"].casefold()}

class Trees:
    def __init__(self,client,owner):
        self.client,self.owner=client,owner
        self.refs,self.trees={},{}
    def head(self,repo,branch):
        k=(repo,branch)
        if k not in self.refs:
            self.refs[k]=self.client.get(f"/repos/{self.owner}/{repo}/git/ref/heads/"+quote(branch,safe="/"))["object"]["sha"]
        return self.refs[k]
    def at(self,repo,sha):
        k=(repo,sha)
        if k not in self.trees:
            result=self.client.get(f"/repos/{self.owner}/{repo}/git/trees/{sha}?recursive=1")
            if result.get("truncated") or not isinstance(result.get("tree"),list):
                raise Unavailable("arbre_incomplet")
            self.trees[k]={x["path"]:x for x in result["tree"]}
        return self.trees[k]
