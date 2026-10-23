cd cpanel/sortie
api Email/list_mail_domains > mail_domains.json
api Email/list_pops > mail_comptes.json
api Email/get_pipe_forwarders > /dev/null 2>&1 || true
api Quota/get_quota_info > quota.json
api SubDomain/list_subdomains > sous_domaines.json 2>/dev/null || true
