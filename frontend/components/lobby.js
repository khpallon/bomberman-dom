import Pistachio from '../framework/pistachio.js'

const layout = `
<section class="lobby mainMenu" id="lobby">
<div id="lobbyContainer">
<h1>CONNECTED USERS</h1>
<p p-bag="timer"></p>
<div id="users" p-bag="userContainer">
</div>
</div>
</section>
`

const state = {
    username: "",
    users: [],
    createUser(name){
        let el = document.createElement("p")
        el.innerHTML = name
        this.users[name] = el
        this.userContainer.appendChild(el)
    },
    deleteUser(name){
        this.users[name].remove()
        delete this.users[name]
    },
    async waitTimer(time){


        if(time == -1){
            // Should stop the wait timer here
            console.log("wait timer canceled")

            this.timer.style.display = "none"
        }else{

            //Should start displaying the wait timer here
            console.log("waiting for players for "+time+" seconds")

                this.timer.style.display = "block"

            for (let i = time; i > 0; i--) {
                this.timer.innerHTML = "Waiting for players: " + i
                await new Promise(resolve => setTimeout(resolve, 1000))
              }
            
        }
    },
    async startTimer(time){
        if(time == -1){
            // Should stop the wait timer here
            console.log("start timer canceled")

            this.timer.style.display = "none"
        }else{
            //Should start displaying the wait timer here
            console.log("starting game in "+time+" seconds")

            for (let i = time; i > 0; i--) {
                this.timer.innerHTML = "Starting game in: " + i
                await new Promise(resolve => setTimeout(resolve, 1000))
              }
        }
    },
    clear(){
        for( let user of this.users){
            if(user){
                user.remove()
            }
        }
        this.timer.style.display = "none"
        this.users = []
    }
}

const lobbyComponent = new Pistachio.createElement(layout, state)

export default lobbyComponent