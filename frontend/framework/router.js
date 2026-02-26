class Router {
    static instance = null

    constructor(routes) {
        if (Router.instance) {
            return Router.instance
        }
        this.routes = routes || {}
        Router.instance = this
    }

    createRoutes(...routes){
        routes.forEach(({ route, root, component }) => {
            if (route && root && component) {
                this.routes[route] = { root, component }
            }
        })
    }

    renderComponent(rootElementSelector,component){
        const rootElement = document.querySelector(rootElementSelector)
        rootElement.innerHTML = ''
        if (component instanceof Object) {
            rootElement.appendChild(this.render(component))
        } else {
            rootElement.appendChild(component)
        }
    }
    renderPath() {
        const path = window.location.hash.slice(1) || '/'
        const route = this.routes[path]
        if (route && route.component && route.root) {
            this.renderComponent(route.root, route.component)
        }
    }

    navigate(path){
        window.location.hash = path
    }

    start() {
    window.addEventListener('hashchange', () => this.renderPath())
    if (!window.location.hash) {
        this.navigate('/')
    } else {
        this.renderPath()
    }
}

    render(component) {
        if (component instanceof Object && component.render instanceof Function) {
            return component.render()
        }
        return component
    }
}

export default Router