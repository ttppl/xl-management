import {useContext} from "react";
import {LayoutContext, LayoutProviderType} from "../App";
import {Button, Col, Row} from "antd";
import LoginCard from "../components/LoginCard";
import {logout} from "../request/userRequest";
import {showFailMessage, showSuccessMessage} from "../utils/message";
import JsonEditorMini from "../components/JsonEditorMini";

function Home() {
    const {user,setUser} = useContext<LayoutProviderType>(LayoutContext)

    const handleLogOutUser = ()=>{
        logout().then(res=>{
            if(res.success){
                setUser?.({} as any)
                showSuccessMessage('已退出登录！')
            }else {
                showFailMessage(res.msg||'退出登录失败！')
            }
        })
    }

    if(!user?.userId) {
        return <div>
            <Row justify={"center"} align={"middle"}>
                <LoginCard/>
            </Row>
        </div>
    }
    return <div style={{padding:'20px'}}>
        <Row justify={"space-between"}>
            <Col>{user.userName},你好！</Col>
            <Col><Button onClick={handleLogOutUser}>退出登录</Button></Col>
        </Row>
        <JsonEditorMini template={'test'}/>
    </div>
}

export default Home
