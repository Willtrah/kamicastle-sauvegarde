# Lecture seule : etat du compte
cd cpanel/sortie
api DomainInfo/domains_data > domaines.json
api Ftp/list_ftp > ftp.json
api Fileman/list_files --get --data-urlencode "dir=/home/jaunbxbm" -d include_mime=0 > home.json
api Fileman/list_files --get --data-urlencode "dir=/home/jaunbxbm/kamicastle.art" > kamicastle.json
api Fileman/list_files --get --data-urlencode "dir=/home/jaunbxbm/kamicastle.art/data" > kamicastle-data.json
api CronJob/list_cron > cron.json 2>/dev/null || true
echo "ftp secret longueur: ${#FTP_PASSWORD}"
