# Custom ERPNext image: the stock v15.121.4 image plus the erp_theme app.
# Build from the theme/ directory so no other repo files (for example .env) enter the build.
#   docker build -t erpnext-theme:v15.121.4 /opt/docker/erpnext/theme
FROM frappe/erpnext:v15.121.4

COPY --chown=frappe:frappe erp_theme /home/frappe/frappe-bench/apps/erp_theme

RUN /home/frappe/frappe-bench/env/bin/pip install --no-cache-dir -e /home/frappe/frappe-bench/apps/erp_theme \
 && /home/frappe/frappe-bench/env/bin/python -c "p='/home/frappe/frappe-bench/sites/apps.txt'; a=open(p).read().split(); a=a if 'erp_theme' in a else a+['erp_theme']; open(p,'w').write('\n'.join(a)+'\n')" \
 && ln -s ../apps/erp_theme/erp_theme/public /home/frappe/frappe-bench/assets/erp_theme
