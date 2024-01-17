import {Button, Card, Checkbox, Form, Input} from 'antd'
import {login} from "../request/userRequest";
import Global from "../Global";
import {getLocalStorage, LocalStorageKey, removeLocalStorage, setLocalStorage} from "../utils/storage";
import {useContext} from "react";
import {LayoutContext, LayoutProviderType} from "../App";
import {showFailMessage} from "../utils/message";

interface LoginCardFormData{
    remember:boolean
    userName:string
    password:string
}

function LoginCard() {
    const context = useContext<LayoutProviderType>(LayoutContext)
    const initialValue = getLocalStorage(LocalStorageKey.userInfo)
    const loginUser = async (data:LoginCardFormData) => {
        context?.setLoading?.(true)
        if(data.remember){
            setLocalStorage(LocalStorageKey.userInfo,data)
        }else{
            removeLocalStorage(LocalStorageKey.userInfo)
        }
        const res = await login(data.userName, data.password)
        if(res.success){
            context?.setUser?.(res.data)
            setLocalStorage(LocalStorageKey.authToken,res.data.token)
        }else {
            showFailMessage(res.msg||'登录失败！')
        }
        context?.setLoading?.(false)


    }

    const gotoLoginUrl = () => {
        if(true||(/Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent))) {
            window.location.href = `${Global.baseUrl}/user/login?callbackUrl=${encodeURIComponent(window.location.href)}`
        }
    }

    return <Card title={<span onClick={gotoLoginUrl}>登录</span>} style={{minWidth:'200px',maxWidth: '400px'}}>
        <Form
            initialValues={initialValue}
            onFinish={loginUser}
            // onFinishFailed={onFinishFailed}
            autoComplete="off"
        >
            <Form.Item
                name="userName"
                rules={[{required: true, message: 'Please input your username!'}]}
            >
                <Input autoComplete="off" placeholder="userName / ID"/>
            </Form.Item>

            <Form.Item
                name="password"
                rules={[{required: true, message: 'Please input your password!'}]}
            >
                <Input.Password placeholder="password"/>
            </Form.Item>
            <Form.Item name="remember" valuePropName="checked">
                <Checkbox>Remember me</Checkbox>
            </Form.Item>
            <Form.Item wrapperCol={{offset: 8, span: 16}}>
                <Button type="primary" htmlType="submit">
                    Submit
                </Button>
            </Form.Item>
        </Form>
    </Card>
}

export default LoginCard
