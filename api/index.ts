import express from 'express';
import expressWs from 'express-ws';
import cors from 'cors';
import WebSocket from 'ws';
import {randomUUID} from "node:crypto";


const port = 8008;
const baseApp = express();

const wsInstance = expressWs(baseApp);
const {app} = wsInstance;

app.use(cors());

let connectedClient: { [key: string]: WebSocket } = {};

interface Pixel {
    x: number;
    y: number;
}

const pictures: { type: 'NEW_PATTERN', payload: Pixel[] }[] = [];

interface IncomingMessage {
    type: 'NEW_PATTERN';
    payload: string | Pixel[];
}

app.ws('/pixel', (ws, req) => {

    const id = randomUUID();
    connectedClient[id] = ws;
    console.log("client connected", id)

    ws.on('message', (message) => {
            try {
                const decodedMessage = JSON.parse(message.toString()) as IncomingMessage;

                if (decodedMessage.type === 'NEW_PATTERN') {
                    const pattern = decodedMessage.payload as Pixel[];

                    pictures.push({type: 'NEW_PATTERN', payload: pattern});

                    Object.values(connectedClient).forEach(client => {
                        client.send(JSON.stringify({
                            type: 'NEW_PATTERN',
                            payload: decodedMessage.payload
                        }));
                    });
                }

            } catch (e) {
                ws.send(JSON.stringify({error: 'Invalid message'}))
            }
        }
    )

    ws.on('close', () => {
        console.log('User disconnected');

        delete connectedClient[id];
        console.log("Total connected clients after one left",id);
    });
});


app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
    console.log(`WebSocket endpoint: ws://localhost:${port}/pixel`);
});
