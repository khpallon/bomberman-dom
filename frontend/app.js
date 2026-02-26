import Pistachio from '../framework/pistachio.js'
import Socket from './socket.js'

import chatComponent from './components/chat.js';
import gameComponent from './components/game.js';
import lobbyComponent  from './components/lobby.js';
import startMenuComponent from "./components/startMenu.js";

var socket = new Socket
const router = new Pistachio.Router()

let startMenu = startMenuComponent.create()
let lobby = lobbyComponent.create()
let game = gameComponent.create()
appendChatToComponent(game, socket)
appendChatToComponent(lobby,socket)

game.lobby = lobby

router.createRoutes(
    { root: '#activePage', route: '/', component: startMenu.element },
    { root: '#activePage', route: '/lobby', component: lobby.element },
    { root: '#activePage', route: '/game', component: game.element } 
)

router.navigate('/')
router.start()


// ------ Socket stuff --------

socket.router = router
socket.lobby = lobby
socket.game = game

startMenu.socket = socket
game.socket = socket

function appendChatToComponent(component, socket) {
    let chat = chatComponent.create()
    chat.socket = socket
    socket.chat = chat
    
    if (component.element) {
        component.element.appendChild(chat.element)
    }
    return component
}

export default game