export let language='en'

export function setLanguage(value) {
  language=value==='zh-CN'?'zh-CN':'en'
}

export function t(en,zh) {
  return language==='zh-CN'?zh:en
}

export const illustrations=['Monstera','Prickly pear','Fiddle-leaf fig','Snake plant','Peace lily','Pilea']
export function kinds(locale=language){
  return locale==='zh-CN'?['龟背竹','仙人掌','琴叶榕','虎皮兰','白掌','圆叶椒草']:illustrations
}

export function interval(days) {
  return t(days===1?'Every day':'Every '+days+' days','每 '+days+' 天')
}

export function translate(){
  document.documentElement.lang=language
  for(const el of document.querySelectorAll('[data-zh]')){
    const attr=el.dataset.attr
    el.dataset.en??=attr?el.getAttribute(attr):el.textContent
    const value=t(el.dataset.en,el.dataset.zh)
    if(attr)el.setAttribute(attr,value)
    else el.textContent=value
  }
}
