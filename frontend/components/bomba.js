import Pistachio from '../../framework/pistachio.js'


const layout = `
<div></div>
`

const state = {

    bombaBoom(explotdedTilesArray) {
        explotdedTilesArray.forEach(num => {
            const yPixels = Math.floor(num / 15.) * 32.
            const xPixels = (num - Math.floor(num / 15. )*15.) * 32.
            
            const explosion = document.createElement('img')
            explosion.src = "../images/game/smoshExplode.png"
            explosion.className = 'explosion'
            explosion.style.top = `${yPixels}px`
            explosion.style.left = `${xPixels}px`
            this.element.appendChild(explosion)
            setTimeout(() => {
                this.element.remove()
            }, 200)
        })
    },
}

const bombaComponent = new Pistachio.createElement(layout, state)

export default bombaComponent