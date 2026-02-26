import Pistachio from '../framework/pistachio.js'

const layout = `
<div class="chat">
    <div class="chatbox" style="width:200px;height:300px;border:1px solid black;overflow-y:scroll">
    </div>
    <input id="chatInput" type="textarea" placeholder="SPEAK NOW!"/>
    <button id="btn" @p-click="sendChat"> SEND </button>
</div>
`

const state = {
    sendChat() {
        const text = document.getElementById("chatInput").value
        if (text.trim()) {
            this.socket.sendChat(text)
            document.getElementById("chatInput").value = ''
        }
    }
}

const chatComponent = new Pistachio.createElement(layout, state)

export default chatComponent