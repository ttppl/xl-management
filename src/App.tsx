import React, {createContext, Dispatch, SetStateAction, useEffect, useMemo, useState} from 'react';
import {Avatar, Col, Layout, Menu, Row, Spin, Tabs} from 'antd'
import Sider from "antd/es/layout/Sider";
import {Content, Footer} from "antd/es/layout/layout";
import {useNavigate} from "react-router-dom";
import {getUserInfo, UserType} from "./request/userRequest";
import IconLocal from "./components/IconLocal";
import EventBus from "./utils/EventBus";
import {getParasValue} from "./request/parameterRequest";
import {loadStyleResource} from "./utils/domUtils";
import useRouterCache from "./hooks/useRouterCache";
import Global from "./Global";
import styles from './App.module.scss'
import {MenuItemType} from "antd/es/menu/hooks/useItems";
import {findObjectValueByKey} from "./utils/common";
import Icon from "./components/Icon";

export interface LayoutProviderType {
    setLoading?: Dispatch<SetStateAction<boolean>>
    user?: UserType
    setUser?: Dispatch<SetStateAction<UserType>>
}

export const LayoutContext = createContext<LayoutProviderType>({})


export interface MenuItem {
    label: string,
    key?: string,
    path?: string,
    icon?: string | null,
    hidden?: boolean
    children?: MenuItem[]
}

type MenuType = {
    mode: 'vertical' | 'inline',
    items: MenuItem[]
}

const defaultMenu: MenuType = {
    "mode": "inline",
    "items": [
        {
            "label": "主页",
            "key": "index",
            "path": "/",
            "icon": "home"
        },
        {
            "label": "参数",
            "key": "parameterList",
            "path": "/para/list",
            "icon": "parameter"
        },
        // {
        //     label:'页面管理',
        //     key:'pageManagement',
        //     icon:'file',
        //     children:[{
        //         "label": "页面管理",
        //         "key": "pageList",
        //         "icon": "file",
        //         "path": "/page/list"
        //     },{
        //         "label": "样式管理",
        //         "key": "cssPropertyList",
        //         "icon": "file",
        //         "path": "/cssProperty/list"
        //     }]
        // },
        // {
        //     "label": "页面配置",
        //     "key": "pageConfigList",
        //     "path": "/pageConfig/list",
        //     "icon": "parameter"
        // },
        // {
        //     "icon": "blog",
        //     "key": "blog",
        //     "label": "博客",
        //     "children": [
        //         {
        //             "label": "博客新增",
        //             "key": "blogEdit",
        //             "icon": "blog",
        //             "path": "/blog/edit",
        //         },
        //         {
        //             "label": "博客编辑",
        //             "key": "blogEdit",
        //             "icon": "blog",
        //             "hidden": true,
        //             "path": "/blog/edit/:id",
        //         },
        //         {
        //             "label": "博客管理",
        //             "key": "blogList",
        //             "icon": "blog",
        //             "path": "/blog/list",
        //         }
        //     ]
        // },
        // {
        //     "label": "html",
        //     "key": "codeRun",
        //     "icon": "file",
        //     children: [
        //         {
        //             "label": "网页管理",
        //             "key": "codeRunList",
        //             "icon": "file",
        //             "path": "/codeRun/list"
        //         },
        //         {
        //             "label": "网页编辑器工具",
        //             "key": "webEditorUtilList",
        //             "icon": "file",
        //             "path": "/codeRun/webEditorUtil/list"
        //         }
        //     ]
        // }, {
        //     "label": "参数",
        //     "key": "parameterList",
        //     "path": "/para/list",
        //     "icon": "parameter"
        // }, {
        //     "label": "api",
        //     "key": "api",
        //     "icon": "file",
        //     children: [
        //         {
        //             "label": "api管理",
        //             "key": "apiList",
        //             "icon": "file",
        //             "path": "/api/list"
        //         },
        //         {
        //             "label": "api测试",
        //             "key": "apiTest",
        //             "icon": "file",
        //             "path": "/api/test"
        //         },
        //         {
        //             "label": "api测试",
        //             "key": "apiTest2",
        //             "icon": "blog",
        //             "hidden": true,
        //             "path": "/api/test/:id",
        //         },
        //     ]
        // },
        // {
        //     "label": "其他",
        //     "key": "other",
        //     "icon": "file",
        //     children: [
        //         {
        //             "label": "json模板管理",
        //             "key": "templateList",
        //             "icon": "file",
        //             "path": "/template/list"
        //         },
        //         {
        //             "label": "备选数据管理",
        //             "key": "selectOptionList",
        //             "icon": "file",
        //             "path": "/dynamicList/selectOption_list_page_config"
        //         },
        //         {
        //             "label": "文件管理",
        //             "key": "fileList",
        //             "icon": "file",
        //             "path": "/file/list"
        //         },
        //         {
        //             "label": "svg图标管理",
        //             "key": "svgIconList",
        //             "icon": "file",
        //             "path": "/svgIcon/list"
        //         },
        //         {
        //             "label": "命令管理",
        //             "key": "commandList",
        //             "icon": "file",
        //             "path": "/command/list"
        //         },
        //         {
        //             "label": "账户管理",
        //             "key": "accountList",
        //             "icon": "file",
        //             "path": "/dynamicList/account_list_page_config"
        //         }, {
        //             "label": "用户管理",
        //             "key": "userList",
        //             "icon": "file",
        //             "path": "/dynamicList/user_list_page_config"
        //         },{
        //             "label": "部署",
        //             "key": "deploy",
        //             "icon": "file",
        //             "path": "/deploy"
        //         }
        //     ]
        // }
    ]
}

function App() {
    /** 菜单 */
    const [menu, setMenu] = useState<MenuType>(defaultMenu)
    /** 页面加载动画 */
    const [loading, setLoading] = useState(false)
    /** 用户信息 */
    const [user, setUser] = useState<UserType>({} as UserType)
    /** 路由跳转 */
    const navigate = useNavigate()

    /** 初始化页面 */
    useEffect(() => {
        // 获取用户信息
        getUserInfo().then(res => {
            if (res.data) {
                setUser(res.data)
            }
        })
        /** 监听路由改变事件 */
        EventBus.$on('changeRouterPath', (to = '/') => {
            navigate(to)
        })
    }, [navigate])
    /** 登录后查询菜单配置 */
    useEffect(() => {
        if (user.userId) {
            //获取导航栏目录,获取图标资源
            getParasValue('management_icon_css_url', 'management_menu_config').then(para => {
                loadStyleResource(para['management_icon_css_url'])
                const menuConfig = para['management_menu_config']
                if (menuConfig) {
                    setMenu(menuConfig)
                }
            }).catch(() => {
                console.error('获取菜单信息失败！')
            })
        }
    }, [user.userId])

    const menuItems = useMemo<MenuItemType[]>(() => {
        const formatMenu = (menu: MenuItem[]): MenuItemType[] => {
            return menu.map(item => {
                if (item.hidden) {
                    return null as any
                }
                return {
                    // ...item,
                    key: item.key,
                    label: item.label,
                    icon: item.icon ? <IconLocal className={item.icon}/> : null,
                    children: item.children ? formatMenu(item.children) : null
                } as MenuItemType
            }).filter(n => n)
        }
        return formatMenu(menu.items)
    }, [menu])

    const handleMenuClick = ({key}: any) => {
        const menuItem = findObjectValueByKey<MenuItem>(menu.items, 'key', key)
        if (menuItem) {
            if (menuItem.path) {
                navigate(menuItem.path)
            }
        }
    }

    /** 提供给子路由的一些信息 */
    const provider = useMemo(() => {
        return {setLoading, user, setUser}
    }, [setLoading, user, setUser])


    const {
        routerView,
        tabs,
        deleteTab,
        refreshTab,
        activeTab,
        changeTab
    } = useRouterCache(menu.items)

    const handleEditTab = (targetKey: string | any, action: 'add' | 'remove') => {
        if (action === "remove") {
            deleteTab({path: targetKey});
        }
    }

    const handleChangeTab = (key: string) => {
        changeTab({path: key})
    }

    return <Layout>
        <Sider collapsible collapsedWidth={40} breakpoint={"sm"} style={{height: '100vh',overflow:'auto', paddingBottom: '40px'}}>
            {/*<Space style={{padding:'10px'}} align={"center"} wrap={true} size={10}>*/}
            {/*    <Avatar size={30} icon={<Icon className={"user"}/>} src={Global.getFileUrl(user.userId)}/>*/}
            {/*    <span style={{color:'#ffffff',fontSize:'18px'}}>{user.userName||'未登录'}</span>*/}
            {/*</Space>*/}
            <Row gutter={10} style={{marginTop: '20px'}}>
                <Col offset={3}>
                    <Avatar icon={<IconLocal className={"user"}/>} src={Global.getFileUrl(user.avatar)}/>
                </Col>
                <Col>
                    <span style={{color: '#ffffff', fontSize: '18px'}}>{user.userName || '未登录'}</span>
                </Col>
            </Row>
            <Menu theme="dark"
                  style={{paddingBottom:'40px'}}
                  mode={menu.mode || "inline"}
                  items={menuItems}
                  onClick={handleMenuClick}
            >
            </Menu>
        </Sider>
        <Layout>
            <Spin spinning={loading} tip='页面加载中'>
                <LayoutContext.Provider value={provider}>
                    <div className={styles.mainContent}>
                        <Tabs hideAdd
                              className={styles.tab}
                              type="editable-card"
                              activeKey={activeTab}
                              onEdit={handleEditTab}
                              onChange={handleChangeTab}
                              items={tabs.map(item => {
                                  return {
                                      label: <div style={{lineHeight:'2'}}>
                                          <Icon name={'refresh'} title={'刷新'} size={14} onClick={()=>refreshTab(({path: item.path}))} style={{marginRight:'6px'}}/>
                                          {item.name}</div>,
                                      key: item.path
                                  }
                              })}/>
                        <Content className={styles.content}>
                            <div className={styles.contentMain} style={{backgroundColor: '#ffffff', padding: '10px'}}>
                                {routerView}
                            </div>
                            <Footer className={styles.footer}>xl-management ©2023 Created by lzxll</Footer>
                        </Content>

                    </div>
                </LayoutContext.Provider>
            </Spin>
        </Layout>
    </Layout>
}

export default App;
