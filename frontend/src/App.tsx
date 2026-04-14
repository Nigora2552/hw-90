import './App.css'
import {useEffect, useRef, useState} from "react";
import type {IncomingMessage, Pixel} from "./types";

const App = () => {
    const ws = useRef<WebSocket | null>(null);
    const canvas = useRef<HTMLCanvasElement | null>(null);
    const [drawing, setDrawing] = useState<boolean>(false);

    const startDrawing = (pixel: Pixel[]) => {
        const ctx = canvas.current?.getContext('2d')

        if(ctx){
            pixel.forEach(pix => {
                ctx.fillStyle = 'black';
                ctx.fillRect (pix.x, pix.y, 3,  3);
                ctx.stroke();
            })
        }


    }
    useEffect(() => {
        ws.current = new WebSocket('ws://localhost:8008/pixel');

        ws.current.onmessage = (event) => {
            const decodedMessage = JSON.parse(event.data) as IncomingMessage;

            if (decodedMessage.type === 'NEW_PATTERN') {
                startDrawing(decodedMessage.payload as Pixel[])
            }
        }


        ws.current.onclose = () => console.log('WS closed');
        return () => {
            if (ws.current) {
                ws.current.close();
            }
        };
    }, []);

    return (
        <>
            <canvas
                width={500}
                height={300}
                style={{border: '1px solid black'}}
                onMouseDown={() => setDrawing(true)}
                onMouseUp={() => setDrawing(false)}

            />
        </>
    );
};

export default App;
