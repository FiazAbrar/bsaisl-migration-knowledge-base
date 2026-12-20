# usage: source f.sh; F name page-date at "claim" "quote"
F() { python3 ../../tools/facts.py add --prefix HW --name "$1" --page-date "$2" --status unofficial --at "$3" --claim "$4" --quote "$5" 2>&1 | tail -1; }
