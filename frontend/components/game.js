import Pistachio from '../framework/pistachio.js'

import playerComponent from "./player.js";
import mapComponent from "./map.js";

const layout = `
<section class="game mainMenu">
    <div class="gameWindow">
        <div class="gameObjectContainer" p-bag="gameObjects">
        </div>
        <component type="map" p-bag="map"/>
    </div>
</section>
`



const state = {
    lobby: null,
    players: {},
    gameObjects: null,
    myPlayer: null,
    socket: null,
    map: null,
    _init(){
        console.log(this.map)
        
    },
    gameStarted(data){
        let map = data.Map
        this.clear()
        for(let name of Object.keys(this.lobby.users)){
                let player = playerComponent.create()
                if(name == this.lobby.username){
                    player.localPlayer = true
                    this.myPlayer = player
                }
                player.socket = this.socket
                player.username = name
                player.map = this.map
                this.gameObjects.appendChild(player.element)
                this.players[name] = player
        }
        this.map.generate(map)
        console.log(data)
        this.myPlayer.x = data.StartPos[0]*32
        this.myPlayer.y = data.StartPos[1]*32
        this.socket.sendPosition(this.myPlayer.x,this.myPlayer.y)

    },
    updatePosition(data){
        if(data.Player in this.players){
            this.players[data.Player].x = data.X
            this.players[data.Player].y = data.Y
        }
    },
    clear(){
        for(let player of Object.values(this.players)){
            player.element.remove()
        }
        this.players = {}
        this.map.clear()
    },
    updateLives(data){
        console.log(data)
        let name = data.Name
        let lives = data.Lives
        this.players[name].lives = lives
        console.log(this.players[name])
        if(lives < 1){
            this.players[name].die()
            delete this.players[name]
        }
    }
    
}

const gameComponent = new Pistachio.createElement(layout, state, {player: playerComponent, map: mapComponent})

export default gameComponent