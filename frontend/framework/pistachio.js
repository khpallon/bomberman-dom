import createElement from './element.js'
import Router from './router.js'


class Pistachio {
    constructor(container, data, methods){
        this.data = data
        this.container = container
        //this.container.innerHTML = "Hello everything works ;)"
        this.bindEverything()
    }

    bindEverything(){
        let children = this.container.getElementsByTagName("*")
        for (let child of children){
            let shell = child.getAttribute("p-shell")
            if(shell){
                this.bindData(child, shell)
            }
            for (let attr of child.attributes){
                if (attr.name.includes("@p-")){
                    let event = attr.name.replace('@p-', '')
                    let value = attr.value
                    this.bindCrack(child, event, value)
                }
            }
        }
    }


}

Pistachio.createElement = createElement
Pistachio.Router = Router

export default Pistachio