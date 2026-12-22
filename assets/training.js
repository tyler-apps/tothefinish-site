/* Progressive enhancement: the whole journal is readable without JavaScript. */
(function(){
  'use strict';
  var filters=document.querySelector('.training-filters');
  if(filters){
    var entries=Array.from(document.querySelectorAll('.training-entry'));
    filters.hidden=false;
    filters.addEventListener('click',function(event){
      var button=event.target.closest('button[data-filter]'); if(!button)return;
      var kind=button.dataset.filter, count=0;
      filters.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b===button));});
      entries.forEach(function(entry){entry.hidden=kind!=='all'&&entry.dataset.kind!==kind;if(!entry.hidden)count++;});
      document.querySelector('#training-count').textContent=count+' recorded '+(kind==='all'?'sessions':kind==='run'?'runs':'strength sessions');
      document.querySelector('#training-empty').hidden=count!==0;
    });
  }
  var preview=document.querySelector('#training-preview-latest');
  if(!preview)return;
  fetch('/data/training.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error('unavailable');return r.json();}).then(function(data){
    var week=data.week,list=preview.querySelector('[data-training-days]'); if(!week||!list||!week.days[0].plan)return;
    function label(s,opts){opts.timeZone='UTC';return new Intl.DateTimeFormat('en-US',opts).format(new Date(s+'T12:00:00Z'));}
    var short={month:'short',day:'numeric'};
    preview.querySelector('[data-training-week]').textContent=label(week.start,short)+' to '+label(week.end,short);
    list.replaceChildren.apply(list,week.days.map(function(d){
      var li=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span'),e=document.createElement('em');
      b.textContent=label(d.date,{weekday:'short'});s.textContent=d.plan;e.textContent=d.run_miles?d.run_miles+' mi run':'';
      if(d.run_miles)li.className='done';li.append(b,s,e);return li;
    }));
    var total=preview.querySelector('[data-training-total]'),n=document.createElement('b');n.textContent=String(week.recorded_miles);
    total.replaceChildren(n,document.createTextNode(week.planned_miles==null?' miles run so far':' of '+week.planned_miles+' miles run so far'));
    preview.querySelector('[data-training-asof]').textContent='Watch checked '+label(data.as_of,{month:'long',day:'numeric',year:'numeric'})+'.';
  }).catch(function(){/* Keep the explicitly dated, readable saved week and journal link. */});
})();
