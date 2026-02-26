import Pistachio from '../framework/pistachio.js'
import bombaComponent from './bomba.js'

const layout = `
<div class="map">
</div> `

const state = {
    tiles: [],
    tileValues: [],
    generate(seed){
        for (let tile of seed){
            if (tile === 0){
                this.tileValues.push(tile)
                var tag = document.createElement("img")
                tag.src = "../images/game/brick.png"
                tag.className = "maptile"
                this.element.appendChild(tag)
                this.tiles.push(tag)
                continue
            } else if (tile === 1){
                this.tileValues.push(tile)
                var tag = document.createElement("img")
                tag.src = "../images/game/wood_box.png"
                tag.className = "maptile"
                this.element.appendChild(tag)
                this.tiles.push(tag)
                continue
            } else if (tile === 2){
                this.tileValues.push(tile)
                var tag = document.createElement("img")
                tag.src = "../images/game/emptyblock.png"
                tag.className = "maptile"
                this.element.appendChild(tag)
                this.tiles.push(tag)
                continue
            }
        }
    },
    removeTiles(boxes, boom=true){
        for (let tile of boxes){
            this.tiles[tile].src = "../images/game/emptyblock.png"
            this.tileValues[tile] = 2
        }
        if(boom){

            this.DoBoomBoom(boxes)
        }
    },
    clear(){
        for(let tile of this.tiles){
            tile.remove()
        }
        this.tiles = []
        this.tileValues = []
    },
    AddBomb(pos){
        let x = pos[0]
        let y = pos[1]
        console.log(x,y)
        this.tileValues[(y*15)+x] = 0
        this.tiles[(y*15)+x].src = "../images/game/bomba.png" 
    },
    DoBoomBoom(tiles){
        let bomba = bombaComponent.create()
        this.element.appendChild(bomba.element)
        bomba.bombaBoom(tiles)
    },
    placePowerUps(data){
        for(let x of Object.entries(data)){
            this.tileValues[x[0]] = x[1]+3
            switch (x[1]){
                case 0:
                    this.tiles[x[0]].src = "../images/game/bombapower.png"
                    break
                case 1:
                    this.tiles[x[0]].src = "../images/game/firepower.png"
                    break
                case 2:
                    this.tiles[x[0]].src = "../images/game/spedpower.png"
                    break
            }
        }
    }
}


const mapComponent = new Pistachio.createElement(layout, state)

export default mapComponent