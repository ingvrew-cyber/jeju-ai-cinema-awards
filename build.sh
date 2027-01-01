#!/bin/sh
cd "$(dirname "$0")"
[ -f src/85_i18n.html ] || printf '<script>window.__I18N={keys:[],tr:{}};</script>\n' > src/85_i18n.html
cat src/00_head.html src/05_trailer.html src/10_about_program.html src/12_committee.html src/20_awards_call.html src/30_formats_rules.html src/40_submit_faq_footer.html src/85_i18n.html src/90_script.html > index.html
wc -c index.html
