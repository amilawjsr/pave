export interface Theme { bg:string; ink:string; mute:string; line:string; road:string; panel:string; pave:string; dash:string; good:string; bad:string; cool:string; dark:boolean }
// One road, one day. Each act is an hour of light.
export const themes: Record<string, Theme> = {
  why:    { bg:'#141833', ink:'#ece9f5', mute:'#a3a5c9', line:'#3a4070', road:'#2b305a', panel:'#1d2248', pave:'#ffc24b', dash:'#141833', good:'#6fd6b0', bad:'#ff6f62', cool:'#8ea2ff', dark:true },
  what:   { bg:'#f1dde0', ink:'#2c1838', mute:'#6c4f71', line:'#cfaeba', road:'#dcc0c9', panel:'#faeeee', pave:'#e98a0c', dash:'#fff3e6', good:'#14795b', bad:'#c92f35', cool:'#5a55c9', dark:false },
  how:    { bg:'#dbe8f1', ink:'#0c2236', mute:'#456179', line:'#aac2d4', road:'#c0d3e1', panel:'#f0f6fa', pave:'#f0990a', dash:'#fff6e0', good:'#0b7a58', bad:'#cf3826', cool:'#2b66d9', dark:false },
  flow:   { bg:'#f4b753', ink:'#2b1606', mute:'#69410a', line:'#d1922c', road:'#e0a23d', panel:'#fcd68f', pave:'#2b1606', dash:'#f4b753', good:'#07614a', bad:'#b01f0e', cool:'#2d3f9e', dark:false },
  people: { bg:'#43234f', ink:'#fdeee6', mute:'#cdaccb', line:'#70497c', road:'#5a3567', panel:'#522d60', pave:'#ffae62', dash:'#43234f', good:'#7fe0b8', bad:'#ff7f72', cool:'#aab4ff', dark:true },
  agents: { bg:'#06202a', ink:'#e5f4f2', mute:'#8db0b4', line:'#215060', road:'#143846', panel:'#0c2d39', pave:'#ffd166', dash:'#06202a', good:'#6be3b0', bad:'#ff7f6c', cool:'#6cc7ff', dark:true },
  dawn:   { bg:'#e7e4f3', ink:'#1d1a3a', mute:'#5a5680', line:'#c2bddb', road:'#d0cbe4', panel:'#f6f4fb', pave:'#e0760f', dash:'#fff3e6', good:'#14795b', bad:'#c92f35', cool:'#4d55cf', dark:false },
}
