import Pistachio from '../framework/pistachio.js'


const layout = `
<section class="mainMenu">
        <img id="img1" src="images/game/bomba.png" data-speed="-5" class="layer" style="width: 10%;left: 20%;top: 0%;" />
        <img id="img2" src="images/game/bomba.png" data-speed="-5" class="layer" style="width: 10%;right: 47.5%;top: 70%;" />
        <img id="img3" src="images/game/bomba.png" data-speed="-5" class="layer" style="width: 10%;right: 25%;top: 0%;" />
        <img id="img4" src="images/game/bomba.png" data-speed="-5" class="layer" style="width: 10%;left: 0%;top: 70%;" />
        <img id="img5" src="images/game/bomba.png" data-speed="-5" class="layer" style="width: 10%;right: 7%;top: 70%;" />
        <img id="img6" src="images/game/bomberlad_front_static.png" data-speed="4" class="layer" style="width: 30%;left: 10%;" />
        <img id="img7" src="images/game/bomberlad_front_static.png" data-speed="4" class="layer" style="width: 30%;right: 9%;" />
        <img id="img8" src="images/game/smoshExplode.png" data-speed="8" class="layer" style="width: 11%;right: 42%;top: 10%;" />
        <img id="img9" src="images/game/smoshExplode.png" data-speed="8" class="layer" style="width: 11%;right: 1%;top: 10%;" />
        <img id="img10" src="images/game/smoshExplode.png" data-speed="8" class="layer" style="width: 11%;left: 5%;top: 10%;" />
        <img id="img11" src="images/game/smoshExplode.png" data-speed="8" class="layer" style="width: 11%;right: 20%;top: 79.5%;" />
        <img id="img12" src="images/game/smoshExplode.png" data-speed="8" class="layer" style="width: 11%;left: 25%;top: 79.5%;" />
        <div class="wrapper">
        <form onSubmit="return false;">
                <h1>Main Menu</h1>
                <div class="input-box">
                    <input type="text" placeholder="Enter player name" p-crack="username"></input>
                    <i class='bx bx-user' ></i>
                </div>
                <button class="btn" @p-click="login">Play</button>
        </form>
        </div>
    </section>
`

const state = {
    username: "",
    socket: null,
    _init(){
        document.addEventListener("mousemove", parallax);
        function parallax(e){
            this.querySelectorAll('.layer').forEach(layer => {
                const speed = layer.getAttribute('data-speed')

                const x = (window.innerWidth - e.pageX*speed)/100
                const y = (window.innerHeight - e.pageY*speed)/100

                layer.style.transform = `translateX(${x}px) translateY(${y}px)`
            })
        }
    },
    login(){
        //alert(this.username)
        this.socket.connectToServer(this.username)
    }
}

const startMenuComponent = new Pistachio.createElement(layout, state)

export default startMenuComponent