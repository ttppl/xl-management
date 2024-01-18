import {cloneElement, ReactElement, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useLocation, useNavigate, useOutlet} from "react-router-dom";
import {deleteArrayItem, findObjectValueByKey, replaceArrayItem} from "../utils/common";
import {MenuItem} from "../App";
// @ts-ignore
import pathToRegexp from 'path-to-regexp'


type RouterCacheType = Record<string, ReactElement>
interface TabItemType{
    name:string
    path:string
}


function isMatchingRoute(pattern:string, route:string):Record<string, string>|boolean {
    if(!pattern||!route){
        return false
    }
    const keys:any[] = []
    const regex = pathToRegexp(pattern, keys);
    const matches = regex.exec(route);

    if (!matches) {
        return false;
    }
    const params:Record<string, string> = {};
    keys.forEach((key, index) => {
        params[key.name] = matches[index + 1];
    });
    return params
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
        if(location.pathname&&location.pathname!=='/blank'&&outlet&&!routerCache.current[location.pathname]){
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
                // setActiveTab(nextTab?.path || '/')
                navigate(nextTab?.path || '/blank')
            }
        }
    }

    const changeTab = (tab:Partial<TabItemType>)=>{
        if(tab.path) {
            navigate(tab.path)
        }
    }

    const refreshTab = (tab:Partial<TabItemType>)=>{
        navigate('blank')
        delete routerCache.current[tab.path||'']
        setTimeout(()=>{navigate(tab.path||'/')})
    }

    useEffect(() => {
        const matchedRouter = findObjectValueByKey<MenuItem>(menu as any,'path',location.pathname,(p,c)=>!!isMatchingRoute(p,c))
        if(matchedRouter) {
            const matchedKeys = isMatchingRoute(matchedRouter.path as string, location.pathname)
            const matchedKeysString = Object.keys(matchedKeys).map(key=>`${key}:${(matchedKeys as any)[key]}`).join(',')
            const label =matchedRouter.label+(matchedKeysString?`(${matchedKeysString})`:'')
            addTab({name: label, path: location.pathname})
        }else {
            if(location.pathname!=='/blank') {
                addTab({name: '未知页面', path: location.pathname})
            }
        }
        setActiveTab(location.pathname)
    }, [location.pathname, menu]);

    const routerView = useMemo(()=>{
        return tabs.map(tab=>{
            if(routerCache.current[tab.path]) {
                return cloneElement(routerCache.current[tab.path], {
                    key: tab.path,
                    style: {
                        display: tab.path === activeTab ? 'block' : 'none'
                    }
                })
            }
        })
    },[tabs,activeTab])

    return {
        routerView,
        tabs,
        activeTab,
        deleteTab,
        refreshTab,
        changeTab
    }
}

export default useRouterCache