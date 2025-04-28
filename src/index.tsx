import {lazy, StrictMode, Suspense} from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import reportWebVitals from './reportWebVitals';
import {HashRouter, Route, Routes} from "react-router-dom";
import App from "./App";
import {Alert, Row, Spin} from "antd";
// import 'antd/dist/antd.css'

const Home = lazy(()=>import('./pages/Home'))
const DynamicEditableTableList = lazy(()=>import('./pages/DynamicEditableTableList'))
const PageList = lazy(()=>import('./pages/pageConfig/PageList'))
const CssPropertyList = lazy(()=>import('./pages/CssPropertyList'))
const ParameterList = lazy(()=>import('./pages/ParameterList'))
const PageConfigList = lazy(()=>import('./pages/managementPageConfig'))
const BlogEdit = lazy(()=>import('./pages/blog/BlogEdit'))
const BlogList = lazy(()=>import('./pages/blog/BlogList'))
const CodeRunList = lazy(()=>import('./pages/CodeRunList'))
const WebEditorUtilList = lazy(()=>import('./pages/WebEditorUtilList'))
const SvgIconList = lazy(()=>import('./pages/svgIconList'))
const ApiList = lazy(()=>import('./pages/apiList'))
const ApiTest = lazy(()=>import('./pages/apiTest'))
const TemplateList = lazy(()=>import('./pages/templateList'))
const FileList = lazy(()=>import('./pages/FileList'))
const CommandList = lazy(()=>import('./pages/CommandList'))
const Deploy = lazy(()=>import('./pages/deploy/index'))
const DiaryList = lazy(()=>import('./pages/diary/DiaryList'))
const DiaryEdit = lazy(()=>import('./pages/diary/DiaryEdit'))


/** 路由加载界面 */
function RouterLoading(){
    return <Row style={{height:'80vh'}} justify={"center"} align={"middle"}><Spin tip={'路由加载中'}/></Row>
}

ReactDOM.render(
    <StrictMode>
        <HashRouter>
                <Routes>
                    <Route path="/" element={<App/>}>
                        <Route path="/" element={<Suspense fallback={<RouterLoading/>}><Home/></Suspense>}/>
                        <Route path="/dynamicList/:key" element={<Suspense fallback={<RouterLoading/>}><DynamicEditableTableList/></Suspense>}/>
                        <Route path="/page/list" element={<Suspense fallback={<RouterLoading/>}><PageList/></Suspense>}/>
                        <Route path="/cssProperty/list" element={<Suspense fallback={<RouterLoading/>}><CssPropertyList/></Suspense>}/>
                        <Route path="/para/list" element={<Suspense fallback={<RouterLoading/>}><ParameterList/></Suspense>}/>
                        <Route path="/pageConfig/list" element={<Suspense fallback={<RouterLoading/>}><PageConfigList/></Suspense>}/>
                        <Route path="/blog/edit" element={<Suspense fallback={<RouterLoading/>}><BlogEdit/></Suspense>}/>
                        <Route path="/blog/edit/:id" element={<Suspense fallback={<RouterLoading/>}><BlogEdit/></Suspense>}/>
                        <Route path="/blog/list" element={<Suspense fallback={<RouterLoading/>}><BlogList/></Suspense>}/>
                        <Route path="/codeRun/list" element={<Suspense fallback={<RouterLoading/>}><CodeRunList/></Suspense>}/>
                        <Route path="/codeRun/webEditorUtil/list" element={<Suspense fallback={<RouterLoading/>}><WebEditorUtilList/></Suspense>}/>
                        <Route path="/template/list" element={<Suspense fallback={<RouterLoading/>}><TemplateList/></Suspense>}/>
                        <Route path="/file/list" element={<Suspense fallback={<RouterLoading/>}><FileList/></Suspense>}/>
                        <Route path="/svgIcon/list" element={<Suspense fallback={<RouterLoading/>}><SvgIconList/></Suspense>}/>
                        <Route path="/api/list" element={<Suspense fallback={<RouterLoading/>}><ApiList/></Suspense>}/>
                        <Route path="/api/test" element={<Suspense fallback={<RouterLoading/>}><ApiTest/></Suspense>}/>
                        <Route path="/api/test/:id" element={<Suspense fallback={<RouterLoading/>}><ApiTest/></Suspense>}/>
                        <Route path="/command/list" element={<Suspense fallback={<RouterLoading/>}><CommandList/></Suspense>}/>
                        <Route path="/deploy" element={<Suspense fallback={<RouterLoading/>}><Deploy/></Suspense>}/>
                        <Route path="/diary/list" element={<Suspense fallback={<RouterLoading/>}><DiaryList/></Suspense>}/>
                        <Route path="/diary/edit" element={<Suspense fallback={<RouterLoading/>}><DiaryEdit/></Suspense>}/>
                        <Route path="/diary/edit/:id" element={<Suspense fallback={<RouterLoading/>}><DiaryEdit/></Suspense>}/>
                        <Route
                            path="*"
                            element={
                                <Row style={{height:'80vh'}} align={"middle"} justify={"center"}>
                                    <Alert message={'这里什么都没有哦！'} type={"error"}/>
                                </Row>
                            }
                        />
                    </Route>
                </Routes>
        </HashRouter>
    </StrictMode>,
    document.getElementById('root')
);
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();

