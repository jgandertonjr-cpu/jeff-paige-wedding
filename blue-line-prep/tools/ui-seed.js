// Use a disposable preview origin. Always refuse to replace an existing log.
window.seedPreview=function(){
  if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname))throw Error('Local previews only');
  if(['blp-v6','blp-v5','blp-v4','blp-schedule-v1','blp-pre-update-v6'].some(k=>localStorage.getItem(k)!==null))throw Error('Use a clean preview origin');
  const date=new Date();
  date.setDate(date.getDate()-(date.getDay()+6)%7-7);
  const programStart=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  localStorage.setItem('blp-v6',JSON.stringify({v:6,programStart,status:{'1-0':'done'}}));
};
