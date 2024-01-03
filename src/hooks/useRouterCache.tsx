import {cloneElement, ReactElement, useEffect, useMemo, useRef, useState} from "react";
import {useLocation, useNavigate, useOutlet} from "react-router-dom";
import {deleteArrayItem, findObjectValueByKey, replaceArrayItem} from "../utils/common";
import {MenuItem} from "../App";
import {JsonArrayType} from "../types/commonTypes";

type RouterCacheType = Record<string, ReactElement>
interface TabItemType{
    name:string
    path:string
}


function useRouterCache(menu:MenuItem[]){
    const outlet = useOutlet()
    const location = useLocation()
    const navigate = useNavigate()
    const routerCache = useRef<RouterCacheType>({})
    const [tabs,setTabs] = useState<TabItemType[]>([])
    const [activeTab,setActiveTab] = useState('')
    /** 路由切换保存页面缓存 */
    useEffect(()=>{
        if(location.pathname&&outlet&&!routerCache.current[location.pathname]){
            routerCache.current[location.pathname] = <div>{outlet}</div>
        }
    },[location.pathname,outlet])

    const addTab = (tab:TabItemType)=>{
        if(!tabs.find(item=>item.path===tab.path)){
            setTabs([...tabs,tab])
        }else {
            setTabs(replaceArrayItem(tabs,tab,"path"))
        }
    }
    const deleteTab = (tab:Partial<TabItemType>)=>{
        if(tab.path&&tabs.find(item=>item.path===tab.path)){
            const index = tabs.findIndex(item=>item.path===tab.path)
            const newTabs = deleteArrayItem(tabs,tab as TabItemType,'path')
            setTabs(newTabs)
            delete routerCache.current[tab.path]
            if(activeTab===tab.path) {
                const nextTab = newTabs[index] ? newTabs[index] : newTabs[index - 1]
                setActiveTab(nextTab?.path || '')
            }
        }
    }

    const changeTab = (tab:Partial<TabItemType>)=>{
        if(tab.path) {
            navigate(tab.path)
        }
    }

    useEffect(() => {
        addTab({name:findObjectValueByKey<MenuItem>(menu as any,'path',location.pathname)?.label as string||'未知页面',path:location.pathname})
        setActiveTab(location.pathname)
    }, [location.pathname,menu]);

    const routerView = useMemo(()=>{
        return tabs.map(tab=>{
            return cloneElement(routerCache.current[tab.path],{
                key:tab.path,
                style:{
                    display:tab.path===activeTab?'block':'none'
                }
            })
        })
    },[tabs,activeTab])

    return {
        routerView,
        tabs,
        activeTab,
        deleteTab,
        changeTab
    }
}

export default useRouterCache