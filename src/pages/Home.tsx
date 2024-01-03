import {useContext} from "react";
import {LayoutContext, LayoutProviderType} from "../App";
import {Card, Row} from "antd";
import LoginCard from "../components/LoginCard";

function Home() {
    const {user} = useContext<LayoutProviderType>(LayoutContext)
    if(!user?.userId) {
        return <div>
            <Row justify={"center"} align={"middle"}>
                <LoginCard/>
            </Row>
        </div>
    }
    return <div>{user.userName},你好！</div>
}

export default Home
