import HtmlParse from './htmlparse.js'

class createElement {
    constructor(layout, state={}, components={}) {
        this.layout = HtmlParse(layout)
        this.initialState = state
        this.components = components
    }
    create() {
        let state = Object.create(this.initialState)
        
        let element = this.createHTMLElement(this.layout, state)
        state.element = element
        
        if(state._init){
            state._init()
        }

        return state
    }

    createHTMLElement(layout, state){
    
        let component
        let element
        if(layout.tag == "component"){
            component = element = this.components[layout.attrs.type].create()
            element = component.element
        }else{
            element = document.createElement(layout.tag)
        }
        if(layout.hasOwnProperty("attrs")){
            this.setElementAtrributes(layout.attrs, element, state, component)
        }
        if(layout.hasOwnProperty("children")){
            this.appendChildrenElement(layout.children, element, state)
        }
        if(layout.hasOwnProperty("value")){
        element.textContent = layout.value;
    }
        return element
    }
    setElementAtrributes(attrs, element, state, component) {
        if (attrs && attrs instanceof Object) {
            Object.entries(attrs).forEach(([key, value]) => {
                if( key == "p-shell"){
                    this.bindShell(element,value,state)
                }
                else if( key == "p-crack"){
                    this.bindCrack(element,value,state)
                }
                else if( key == "p-bag"){
                    if(component){
                        state[value] = component
                    }else{
                        state[value] = element
                    }
                }
                else if (key.startsWith('@p')) {
                    const event = key.replace('@p-', '')
                    this.bindEvent(element, event, value, state)
                }else{
                    element.setAttribute(key, value);
                }
            });
        }
    }
    appendChildrenElement(children, element, state) {
        children.forEach((child) => {
            if (typeof child === 'string') { // appending text only if it's a string (children: ['hello'])
                element.appendChild(document.createTextNode(child))
            } else if (child instanceof HTMLElement) { // appending directly if its already html element (children: [helloElement])
                element.appendChild(child)
            } else if (child instanceof Object) { // if object - creating nested element and then appending (children: [{tag: , attrs: }])
                const childElement = this.createHTMLElement(child, state)
                childElement.parent = element
                element.appendChild(childElement)
            }
        })
    }

    bindShell(element, shell, state){
        element.textContent = state[shell]
        if(state["_p_shellers_"+shell]){
            state["_p_shellers_"+shell].push(element)
        }else{
            state["_p_shellers_"+shell] = [element]
            Object.defineProperty(state, shell, {
                get: () => state["_"+shell],
                set: (newValue) => {
                    state["_"+shell] = newValue
                    for (const el of state["_p_shellers_"+shell]){
                        el.textContent = newValue;
                    }
                },
            });
        }
        
    }



    bindEvent(element, event, method, state){
        element.addEventListener(event, (event) =>{
            state[method](event)
        })
    }

    bindCrack(element, value, state){
        element.addEventListener("change", (event) =>{
            if (element.nodeName == "INPUT" && element.getAttribute("type") == "checkbox"){
                state[value] = element.checked
            }else{
                state[value] = event.target.value
            }
        })
    }
}


export default createElement