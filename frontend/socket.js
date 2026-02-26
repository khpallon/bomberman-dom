const TYPE_LOGIN = 0
const TYPE_LOGINSUCCESS = 1
const TYPE_KICKED = 2

const TYPE_USERCONNECTED = 3
const TYPE_USERDISCONNECTED = 4

const TYPE_CHATMESSAGE = 5

const TYPE_WAITTIMER = 6
const TYPE_STARTTIMER = 7
const TYPE_GAMESTART = 8

const TYPE_POSITION = 9

const TYPE_BOMB = 10
const TYPE_EXPLOSION = 11

const TYPE_LIVES = 12
const TYPE_GAMEEND = 13

const TYPE_POWERUPS = 14

class Socket {
    constructor(){
        this.socket = null;
        this.username = ""
        this.gameStarted = false
        this.lobby = null
        this.game = null
    }


openSocket(){
    this.socket = new WebSocket("ws://localhost:8080/ws");
    this.socket.onopen = (e)=>{this.connected(e)}
    this.socket.onmessage = (e)=>{this.readMessage(e)}
    this.socket.onclose = (e)=>{this.disconnected(e)}
}

readMessage(e){
    let d = JSON.parse(e.data)
    let type = d.Type
    let data = d.Data
    switch(type){
        case TYPE_LOGINSUCCESS:
            this.loggedIn()
            break;
        case TYPE_KICKED:
            this.kicked(data)
            break
        case TYPE_USERCONNECTED:
            this.userConnected(data)
            break
        case TYPE_USERDISCONNECTED:
            this.userDisconnected(data)
            break
        case TYPE_CHATMESSAGE:
            this.newChatMessage(JSON.parse(data))
            break
        case TYPE_WAITTIMER:
            this.waitTimer(Number.parseFloat(data))
            break
        case TYPE_STARTTIMER:
            this.startTimer(Number.parseFloat(data))
            break
        case TYPE_GAMESTART:
            this.startGame(JSON.parse(data))
            break
        case TYPE_POSITION:
            let d = JSON.parse(data)
            if(d.Player != this.username){
                this.updatePosition(d)
            }
            break
        case TYPE_BOMB:
            this.game.map.AddBomb(JSON.parse(data))
            break
        case TYPE_EXPLOSION:
            this.game.map.removeTiles(JSON.parse(data))
            break
        case TYPE_LIVES:
            this.game.updateLives(JSON.parse(data))
            break;
        case TYPE_GAMEEND:
            alert(`${data} has wone the game! Yipppe!!! Yay yippe!!! yay!!!`)
            break
        case TYPE_POWERUPS:
            this.game.map.placePowerUps(JSON.parse(data))
            console.log(data)
            break

    }
}

sendMessage(type, data){
    if(typeof data !== 'string' && typeof data !== 'number'){
        data = JSON.stringify(data)
    }
    
    this.socket.send(JSON.stringify({Type: type, Data: data}))
}

// ------------------------These the functions that get all the data n stuff, gotta make em more forntendy with the framework n shit


// ----- Getting into the lobby(and getting kicked) ------------
connectToServer(name){ //Function to start connecting to the websocket when user chooses a nickname and presses button
    this.username = name
    this.lobby.username = name
    this.openSocket()
}

connected(){ //Conencted successfuly to the socket
    console.log("connected")
    this.sendMessage(TYPE_LOGIN, this.username) // so lets log in with the username now
}

disconnected(){ //OOps we got disconnected from the socket
    this.router.navigate('/')
    this.socket.close()
    this.clearEverything()
    alert("Lost connection to the server")
}


loggedIn(){ // yaya server liked our username, we are logged in and in the lobby now (here should switch to lobby page)
    this.router.navigate('/lobby')
}

kicked(message){// l bozo, you just got kicked because youve been naughty
    this.router.navigate('/')
    alert("You have been kicked: "+message)
    this.socket.close()
    this.clearEverything()
}




// ----------- Other people getting into the lobby(and leaving) ---------------
userConnected(name){ // new person just joined
   this.lobby.createUser(name)
}

userDisconnected(name){ // nvm new person left us :(
    this.lobby.deleteUser(name)
}




// ---------- Chat --------------
sendChat(){ // Send a chat message when press button
    let text = document.getElementById("chatInput").value
    this.sendMessage(TYPE_CHATMESSAGE, text)
}

newChatMessage(data){ // new chat message just dropped
    let el = document.createElement("p")
    el.innerHTML = data.User + " : " + data.Message
    document.querySelector(".chatbox").appendChild(el)
}




// ------- Timers ---------
waitTimer(time){
    this.lobby.waitTimer(time)
}

startTimer(time){
    this.lobby.startTimer(time)
}




//--------- Game ---------
startGame(data){
    this.gameStarted = true
    console.log("Game started")
    this.router.navigate('/game')
    this.game.gameStarted(data)
}

sendPosition(x,y){
    this.sendMessage(TYPE_POSITION, [x,y])
}

updatePosition(data){
    this.game.updatePosition(data)
}

spawnBomb(size,x,y){
    this.sendMessage(TYPE_BOMB, [size,x,y])
}

// -----------

clearEverything(){
    this.game.clear()
    this.lobby.clear()
}
}



export default Socket