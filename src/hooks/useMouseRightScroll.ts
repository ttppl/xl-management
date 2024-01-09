import React, {useEffect} from "react";
import {addListener, removeListener, removeListenerRS} from "../utils/EventManager";
import throttle from "lodash/throttle";
import {isNull} from "../utils/check";
import {getElementDom, preventContextMenu} from "../utils/domUtils";

/**
 * 右键滚动
 * @param {HTMLElement,React.MutableRefObject<HTMLElement>,string} selector 选择器
 * */
function useMouseRightScroll(selector?:HTMLElement| React.MutableRefObject<HTMLElement>|string){
    //鼠标右键滑动
    useEffect(()=>{
        const dom = getElementDom(selector)
        if(isNull(dom)){
            return
        }
        const listener = addListener(dom,'mousedown',(mouseDownEvent:MouseEvent )=>{
            if(mouseDownEvent.button===2){
                // mouseDownEvent.preventDefault()
                // mouseDownEvent.stopPropagation()
                const startX = mouseDownEvent.clientX
                let lastX = startX
                document.body.style.cursor= "grab"
                const mouseMoveListener = addListener(dom,'mousemove',throttle((mouseMoveEvent)=>{
                    if(isNull(dom)) return
                    const moveX = lastX - mouseMoveEvent.clientX
                    lastX = mouseMoveEvent.clientX
                    if(moveX!==0){
                        dom.scrollLeft += moveX
                    }
                },60))
                const mouseUpListener = addListener(document.body,'mouseup',(mouseUpEvent:MouseEvent)=>{
                    if(mouseUpEvent.clientX!==startX) {
                        preventContextMenu()
                    }
                    document.body.style.cursor= ""

                    if(dom) {
                        removeListener(dom, 'mousemove')
                    }
                    removeListener(document.body,'mouseup')

                    // removeListenerRS(mouseMoveListener)
                    // removeListenerRS(mouseUpListener)
                })
            }
        })
        return ()=>{
            removeListenerRS(listener)
        }
    },[selector])
}
export default useMouseRightScroll
