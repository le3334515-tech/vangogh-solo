
(()=>{
 const by=id=>document.getElementById(id),sheet=by('spacePanel'),tip=v=>by('spaceNotice').textContent=v;
 const legacy=()=>tip('当前版本暂不支持此操作，仍可继续体验。');
 const can=k=>{try{return !!window.tt&&typeof window.tt[k]==='function'&&(typeof window.tt.canIUse!=='function'||window.tt.canIUse(k)!==false)}catch{return false}};
 const invoke=(k,data)=>{if(!can(k))return legacy();try{window.tt[k](data)}catch{legacy()}};
 const fail=e=>{const code=Number(e?.errNo||e?.errorCode);if(code===10502)tip('已取消分享。');else if(code===21100)tip('请先登录抖音。');else if(code===10301||code===10101)legacy();else tip('暂时无法完成，请稍后再试。')};
 function refresh(){if(can('checkFollowAwemeState'))invoke('checkFollowAwemeState',{success:r=>{by('spaceFollow').textContent=r?.hasFollowed?'作者主页':'关注作者'},fail:()=>{}})}
 by('spaceMenu').addEventListener('click',()=>{tip('把这趟旅程送给朋友。');refresh();sheet.showModal()});
 by('spaceClose').addEventListener('click',()=>sheet.close());
 sheet.addEventListener('keydown',e=>e.stopPropagation());
 by('spaceFav').addEventListener('click',()=>invoke('showFavoriteGuide',{type:'bar',position:'bottom',success:r=>tip(r?.isFavorited?'已收藏。':'点击底部提示即可收藏。'),fail}));
 by('spaceFollow').addEventListener('click',()=>invoke('openAwemeUserProfile',{success:r=>tip(r?.hasFollowed?'已关注作者。':'可以在作者主页选择关注。'),fail}));
 const share=()=>({query:'from=gallery',fail,success:()=>tip('已分享。')});
 by('spaceShare').addEventListener('click',()=>invoke('shareAppMessage',share()));
 if(can('onFavoriteStateChange'))invoke('onFavoriteStateChange',r=>{if(r?.isFavorited)tip('已收藏。')});
 if(can('onShareAppMessage'))invoke('onShareAppMessage',r=>Object.assign(share(),r?.channel?{channel:r.channel}:{}));
 if(can('onShow'))invoke('onShow',refresh);refresh()
})();
