/* Home page title: the letter chet of "room" is a doorway, and light falls through it onto the second word.
   The nearer the next exam, the wider the door opens: srDoor(days) is called from theme.js. */
(function(){
  var s=document.querySelector('svg.door');if(!s)return;
  var d=s.dataset,x0=+d.x0,x1=+d.x1,top=+d.top,base=+d.base,W=x1-x0,now=0,raf=0;
  var beams=s.querySelectorAll('.beam'),leaf=s.querySelector('.leaf'),lit=s.querySelector('rect.lit');
  function draw(o){now=o;
    var edge=x0+W*(1-o)*.92,H=430-base,l=edge-(edge+40)*(.25+.75*o),r=x1-10-45*o;      /* o: 0 closed, 1 wide open */
    var p=edge.toFixed(1)+','+base+' '+x1+','+base+' '+r.toFixed(1)+','+(base+H)+' '+l.toFixed(1)+','+(base+H);
    beams.forEach(function(b){b.setAttribute('points',o<.02?'0,0 0,0 0,0':p)});
    lit.setAttribute('x',edge);lit.setAttribute('width',o<.02?0:x1-edge+.6);lit.setAttribute('height',base-top+1);
    leaf.setAttribute('points',x0+','+top+' '+edge.toFixed(1)+','+(top+9*o).toFixed(1)+' '+edge.toFixed(1)+','+(base-11*o).toFixed(1)+' '+x0+','+base)}
  function to(o){cancelAnimationFrame(raf);
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){draw(o);return}
    var a=now,t0=0;raf=requestAnimationFrame(function f(t){t0=t0||t;var k=Math.min(1,(t-t0)/1500),e=1-Math.pow(1-k,4);draw(a+(o-a)*e);if(k<1)raf=requestAnimationFrame(f)})}
  window.srDoor=function(days){to(days==null?.62:Math.max(.4,Math.min(1,1-(days-3)/60)))};
  draw(0);setTimeout(function(){if(!now)srDoor(null)},400);
})();
