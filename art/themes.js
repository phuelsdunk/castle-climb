// What every land looks like, for the 2D sketches and the 3D map alike. wash: the colour of its ground, hill: of its high ground, rock: its mountains, t: its three kinds of trees, o: its big tree, more: what the scattered things of the generator become here. Trees are [thing, size, colour]
export const THEME=[
{name:'Open Games',wash:'#b7c487',hill:'#9fb574',rock:'#b3a790',t:[['tree',.62],['fruit',.5,'r'],['tree',.5,'l']],o:['oak',.42],more:{bush:['flowers',.3],logs:['hay',.34]}},
{name:'Sicily',wash:'#dfc685',hill:'#cfa95f',rock:'#bb9573',t:[['cypress',.62],['palm',.6],['fruit',.5,'o']],o:['fruit',.72,'y'],more:{mushrooms:['amphora',.25],bush:['vines',.24],logs:['ruin',.24]}},
{name:'France',wash:'#c9c98b',hill:'#b1b873',rock:'#c2b79d',t:[['cypress',.5],['tree',.55],['fruit',.5,'p']],o:['poplars',.5],more:{bush:['lavender',.34],mushrooms:['lavender',.34],logs:['vines',.26],rocks:['vines',.26]}},
{name:'Caro-Kann',wash:'#bdb99c',hill:'#a4a288',rock:'#8f887a',t:[['pine',.66],['pine',.54],['birch',.56]],o:['pine',.95],more:{bush:['stones',.24],mushrooms:['rocks',.16]}},
{name:'Wild Woods',wash:'#93a778',hill:'#7c9364',rock:'#9a907c',t:[['pine',.7,'v'],['tree',.64],['oak',.36]],o:['oak',.56],more:{bush:['fern',.3],mushrooms:['toadstool',.34],sheep:['stag',.34],cow:['stag',.34]}},
{name:'London Shores',wash:'#afc2ae',hill:'#98ae9c',rock:'#a7a79b',t:[['willow',.42],['birch',.54],['tree',.56]],o:['willow',.6],more:{bush:['reeds',.36],mushrooms:['reeds',.36],hay:['barrel',.25]}},
{name:'Indian Lands',wash:'#e2bd72',hill:'#d2a257',rock:'#c08f68',t:[['palm',.66],['palm',.54],['fruit',.52,'o']],o:['banyan',.5],more:{bush:['fern',.28],mushrooms:['jasmine',.3],sheep:['elephant',.24],deer:['elephant',.24],logs:['hay',.3]}},
{name:"Queen's Gambit",wash:'#c9bd95',hill:'#b6a884',rock:'#b1a0a0',t:[['tree',.58,'i'],['cypress',.56],['tree',.52]],o:['oak',.44,'i'],more:{bush:['rose',.24],mushrooms:['tulips',.28],logs:['hedge',.28]}},
{name:'English Isle',wash:'#a8c07c',hill:'#90ad68',rock:'#b9b3a0',t:[['oak',.34],['tree',.58],['birch',.52]],o:['oak',.5],more:{bush:['hedge',.3],mushrooms:['clover',.3],rocks:['stones',.28],deer:['sheep',.3]}},
{name:"Champions' Isle",wash:'#dfcc86',hill:'#d0b667',rock:'#c9b99a',t:[['cypress',.6],['fruit',.5,'y'],['palm',.56]],o:['oak',.46,'y'],more:{bush:['flowers',.3],mushrooms:['lotus',.2]}}];
// the things of the generator, where a land has nothing of its own
export const THINGS={rocks:['rocks',.2],bush:['bush',.42],mushrooms:['toadstool',.28],sheep:['sheep',.3],deer:['stag',.32],fence:['fence',.34],fire:['fire',.24],cart:['cart',.32],hay:['hay',.36],logs:['barrel',.25],crystal:['crystal',.24],wheat:['field',.5],garden:['flowers',.4],watch:['signpost',.34],well:['well',.32],cow:['cow',.32],scarecrow:['scarecrow',.32],fallen:['fallen',.3],hives:['stones',.24],ruin:['ruin',.3]};
export const SEA={serpent:['serpent',1.1],wreck:['wreck',.8],lighthouse:['light',.9],boat:['boat',.8],whale:['ship',.9]};
