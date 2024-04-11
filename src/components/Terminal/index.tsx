import {Terminal} from 'xterm'
import {AttachAddon} from 'xterm-addon-attach';
import {FitAddon} from 'xterm-addon-fit';
import React, {forwardRef, Ref, useEffect, useImperativeHandle, useRef, useState} from "react";
import {getTerminalId, resizeTerminal} from "../../request/terminalRequest";
import 'xterm/css/xterm.css'
import {Button} from 'antd';
import {isNull, isNum} from "../../utils/check";
import {addListener, removeListenerRS} from "../../utils/EventManager";
import styles from './index.module.scss'
import {getClass} from "../../utils/domUtils";
import IconLocal from "../IconLocal";
import {showFailMessage} from "../../utils/message";
import Global from "../../Global";
import {Nullable} from "../../types/commonTypes";

interface Props {
    /** 初始化后直接连接 */
    connectWhenInit?: boolean | undefined
}
/** 外部暴露方法类型 */
export interface TerminalPanelImplRef{
    /** 运行命令 */
    runCmd:(cmd:string)=>void
}

function TerminalPanel(props: Props, ref?: Ref<Nullable<TerminalPanelImplRef>>) {
    /** 终端实例 */
    const terminalInstance = useRef<Terminal>(new Terminal({rendererType: 'dom', convertEol: true,}))
    /** 终端信息 */
    const terminalInfo = useRef<{ pid?: string | number, webSocket?: WebSocket }>({})
    /** 终端尺寸自适应插件 */
    const fitAddon = useRef(new FitAddon())
    /** 是否连接 */
    const [isConnected, setIsConnected] = useState(false)
    /** 终端class */
    const [classes,setClasses] = useState<Array<string>>([])
    /** 初始化终端 */
    useEffect(() => {
        const terminal = terminalInstance.current
        const termDom = document.getElementById('xl-terminal')
        if(isNull(termDom)) return
        // 清空terminal
        while (termDom.children.length) {
            termDom.removeChild(termDom.children[0]);
        }
        terminal.open(termDom);
        terminal.loadAddon(fitAddon.current);
        fitAddon.current.fit();
        // 查看特殊字符编码
        // terminal.onData(data=>{
        //     console.log(escape(data))
        // })

        if (props.connectWhenInit) {
            connect().catch(()=>showFailMessage('终端连接失败！'))
        } else {
            terminalInstance.current.writeln('Click the \'connect\' button to establish the connection!')
        }
        terminal.onResize((size) => {
            //pid不存在或rows小于3的，不做处理
            if (!terminalInfo.current.pid || size.rows < 3) {
                return;
            }
            resizeTerminal(terminalInfo.current.pid, size)
        })
        const resizeEvent = addListener(window,'resize',(e)=>{
            fitAddon.current.fit()
        })
        return () => {
            terminalInfo.current.webSocket?.close()
            removeListenerRS(resizeEvent)
        }
    }, [])
    /** 暴露方法 */
    useImperativeHandle(ref, () => ({
        runCmd
    }), [isConnected])
    /** 执行命令 */
    const runCmd = async (cmd: string) => {
        if (!isConnected) {
            await connect()
        }
        terminalInfo.current.webSocket?.send(cmd + String.fromCharCode(13))
    }
    /** 连接终端 */
    const connect = async () => {
        return new Promise(async (resolve,reject)=>{
            terminalInstance.current.writeln('connecting...')
            const id = await getTerminalId()
            if (isNum(id)) {
                terminalInfo.current.pid = id
                terminalInfo.current.webSocket = new WebSocket(`${Global.baseWsUrl}/ws/terminals/${id}`);
                terminalInfo.current.webSocket.onopen = async ()=>{
                    const attachAddon = new AttachAddon(terminalInfo.current.webSocket as WebSocket);
                    terminalInstance.current.loadAddon(attachAddon);
                    terminalInstance.current.writeln('connected')
                    await resizeTerminal(terminalInfo.current.pid as string,
                        {
                            cols: terminalInstance.current.cols,
                            rows: terminalInstance.current.rows
                        })

                    setIsConnected(true)
                    resolve(true)
                }
                terminalInfo.current.webSocket.onclose = () => {
                    terminalInfo.current = {}
                    terminalInstance.current.writeln('\ndisConnected')
                    setIsConnected(false)
                }
                terminalInfo.current.webSocket.onerror = ()=>{
                    reject('建立ws连接失败')
                }
            }else {
                terminalInstance.current.writeln('connect failed')
                setIsConnected(false)
                reject('获取终端id失败')
            }
        })
    }
    /** 断开连接 */
    const disconnect = () => {
        terminalInfo.current.webSocket?.close()
    }
    /** 全屏显示 */
    const max = ()=>{
        const className:string = styles.xlTerminalMax
        const newClass = [...classes]
        if(classes.includes(className)){
            newClass.splice(newClass.indexOf(className),1)
        }else {
            newClass.push(className)
        }
        setClasses(newClass)
    }
    /** class改变后需要自适应 */
    useEffect(()=>{
        fitAddon.current.fit()
    },[classes])

    return <>
        <div className={styles.xlTerminalButtons}>
            {isConnected ? <Button onClick={disconnect}>断开连接</Button>
                : <Button danger onClick={connect}>连接</Button>}
            <Button onClick={() => runCmd('\u0003')}>终止</Button>
            <Button onClick={() => runCmd('clear')}>清除</Button>
            <Button onClick={max}>全屏</Button>
        </div>
        {classes.includes(styles.xlTerminalMax)&&<IconLocal className={getClass('close',styles.closeIcon)}
                                                            color='white'
                                                            size={30}
                                                            onClick={max}/>}
        <div id='xl-terminal' className={getClass(classes,styles.terminal)}>
        </div>
    </>
}

export default forwardRef(TerminalPanel)
