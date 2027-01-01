# the films without the boards, short: sh view.sh films.json [from] [how many]
node sheet.mjs $1 ${2:-0} ${3:-999} | grep -v '^ [1-8] |\|a  b  c\|^$\|^film\|their last move'
