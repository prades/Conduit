export Q=.8 N=110
r(){ [ -f done/$2-$3 ] || { v/bin/python $1 $3 > logs/$2-$3.log 2>&1 && grep -q RENDERED logs/$2-$3.log && cp out/$2-$3.png final/ && touch done/$2-$3; }; }
mkdir -p done logs final
for e in core metal rock; do r s_mother.py motherwall $e; done
for e in flux water ground; do r s_else.py elsewhere $e; done
for e in electric core ground; do r s_more.py morewatt $e; done
for e in fire rock metal; do r s_grudge.py grudge $e; done
for e in ice fire electric; do r s_kelvin.py kelvin $e; done
for e in toxic blossom water; do r s_honey.py honeybane $e; done
for e in fire electric ice flux core toxic blossom water ground rock metal none; do r s_eight.py double8 $e; done
echo ALLDONE; ls final | wc -l
