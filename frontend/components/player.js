import Pistachio from '../framework/pistachio.js'

let inputmap ={
    w:"up",
    s:"down",
    a:"left",
    d:"right",
    " ":"use" //key is space
}

let mapSize = 960
let tileSize = 32 
let playerSize = 16

const layout = `
<div class="player">
    <img src="../images/game/bomberlad_front_static.png"/>
    <p p-shell="username" class="username"></p>
    <p p-shell="lives" class="lives"></p>
</div>
`

const state = {
    username: "",

    x: 128,
    y: 128,

    speed: 2,
    canMoveItMoveIt: true,

    canUseIt: true,
    maxBombs: 1,
    currBombs: 1,
    cooldown: 3,
    explosionSize: 1,
    localPlayer: false,
    lives: 3,

    input: null,

    socket: null,
    map: null,

    _init(){
        this.input = {
            up:false,
            down:false,
            left:false,
            right:false,
            use:false
        }
        document.addEventListener('keydown', (e) => {this.ILikeToMoveIt(e)})
        //Moricio I cant... I cant move it move it anymore
        document.addEventListener('keyup', (e) => {this.ICantMoveIt(e)})
        this.PreformAnimation()
        this.currBombs = this.maxBombs
    },

    ILikeToMoveIt(e){
        if(!this.localPlayer){
            return
        }
        if(this.canMoveItMoveIt){
            switch (inputmap[e.key]) {
                case "up":
                    this.input.up = true
                    break;
    
                case "down":
                    this.input.down = true
                    break;
    
                case "left":
                    this.input.left = true
                    break;
                    
                case "right":
                    this.input.right = true
                    break;
                
                case "use":
                    if(this.canUseIt){
                        this.input.use = true
                    }
                    break;
            }
        }
    },

    ICantMoveIt(e){
        if(!this.localPlayer){
            return
        }
        switch (inputmap[e.key]) {
            case "up":
                this.input.up = false
                break;

            case "down":
                this.input.down = false
                break;
    
            case "left":
                this.input.left = false
                break;
                
            case "right":
                this.input.right = false
                break;
            
            case "use":
                this.input.use = false
                break;
        
            default:
                break;
        }
    },

    MoveIt(){
        if(!this.localPlayer){
            return
        }
        let moved = false
        if(this.input.up){
            this.y -= this.speed
            moved = true
        }
        if(this.input.down){
            this.y += this.speed
            moved = true
        }
        if(this.input.left){
            this.x -= this.speed
            moved = true
        }
        if(this.input.right){
            this.x += this.speed
            moved = true
        }
        if(this.canUseIt){
            if(this.input.use){
                this.SpawnBomb()
            }
        }
        if(moved){
            this.socket.sendPosition(this.x,this.y)
        }
    },


    SpawnBomb(){
        let tilex = Math.floor((this.x+tileSize/2)/tileSize)
        let tiley = Math.floor((this.y+tileSize/2)/tileSize)

        let currTile = this.map.tileValues[(tiley*15)+tilex]
        if(this.currBombs >0 && this.canUseIt && currTile != 0){
            this.socket.spawnBomb(this.explosionSize, Math.floor((this.x+tileSize/2.)/tileSize), Math.floor((this.y+tileSize/2.)/tileSize))
            console.log(Math.floor((this.x+tileSize/2.)/tileSize), Math.floor((this.y+playerSize/2.)/tileSize))
            console.log("bomb")
            this.currBombs--
            this.canUseIt = false
            setTimeout(()=> this.canUseIt = true,(200));
            setTimeout(()=> this.BombReady(),(this.cooldown * 1000));
        }
    },

    BombReady(){
        this.currBombs++
    }, 
    
    CheckForCollisions(){
        let tilex = Math.floor((this.x+tileSize/2)/tileSize)
        let tiley = Math.floor((this.y+tileSize/2)/tileSize)

        let distx = this.x - tilex*tileSize 
        let disty = this.y - tiley*tileSize 

        if(distx>tileSize/2-playerSize/2){
            if(this.map.tileValues[(tiley*15)+tilex+1] < 2){
                this.x = tilex * tileSize + playerSize/2
            }
        }
        if(distx<-tileSize/2+playerSize/2){
            if(this.map.tileValues[(tiley*15)+tilex-1] < 2){
                this.x = tilex * tileSize - playerSize/2
            }
        }

        if(disty>tileSize/2-playerSize/2){
            if(this.map.tileValues[((tiley+1)*15)+tilex] < 2){
                this.y = tiley * tileSize + playerSize/2
            }
        }
        if(disty<-tileSize/2+playerSize/2){
            if(this.map.tileValues[((tiley-1)*15)+tilex] < 2){
                this.y = tiley * tileSize - playerSize/2
            }
        }

        /*
        If distx is above 20 it means the player is starting to move into the tile on his right. If the tile on his right is solid, then his x position should be set to tilex*40+20, so he stops right before the solid tile
        If distx is below -20 then the player is starting to move into the tile on his left. If its solid, position should be tilex*40 -20

        same goes with disty, above 20 = check tile on top, below 20 = check tile on bottom
        */
        
    },

    PreformAnimation() {
        this.MoveIt();
        this.CheckForCollisions();
        if(this.map){

            this.CheckForPower()
        }
        requestAnimationFrame(() => {this.PreformAnimation()});
        this.element.style.top = this.y-playerSize/2 + "px"
        this.element.style.left = this.x + "px"
    },

    die(){
        this.canMoveItMoveIt = false
        this.canUseIt = false
        this.element.remove()
    },

    CheckForPower(){

        let tilex = Math.floor((this.x+tileSize/2)/tileSize)
        let tiley = Math.floor((this.y+tileSize/2)/tileSize)

        let currTile = this.map.tileValues[(tiley*15)+tilex]

        if(currTile > 2){
            if(currTile === 3){
                this.maxBombs ++
                this.currBombs ++
            }else if(currTile === 4){
                this.explosionSize ++
            }else if(currTile === 5){
                this.speed ++
            }
            this.map.removeTiles([(tiley*15)+tilex], false)
        }

    }
} 
let a = 0
const playerComponent = new Pistachio.createElement(layout, state)

export default playerComponent

