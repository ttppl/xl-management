import useRequest from "../../hooks/useRequest";
import {ApiObjType, ApiType, baseApiRequest} from "../../request/apiRequest";
import {Button, Col, Collapse, Drawer, Form, Row, Select, Spin, Tabs} from "antd";
import {useParams} from "react-router-dom";
import {useEffect, useMemo, useState} from "react";
import {showFailMessage} from "../../utils/message";
import {getParsedJsonAsync, getStringifyJson} from "../../utils/common";
import {cloneDeep} from "lodash";
import DynamicInputElement from "../../components/EditableTable/DynamicInputElement";
import axios, {AxiosResponse} from "axios";
import Global from "../../Global";
import MentionInput from "../../components/form/MentionInput";
import {isJsonObject, isString} from "../../utils/check";

const BaseUrlOptions = [
    {
        label: Global.baseUrl,
        value: Global.baseUrl
    },
    {
        label: 'https://test.api.lzxll.com',
        value: 'https://test.api.lzxll.com'
    },
    {
        label: 'http://localhost:5000',
        value: 'http://localhost:5000'
    }
    ]

function ApiTest() {

    const params = useParams()

    const [selected, setSelected] = useState<ApiType>()
    const [basePath, setBasePath] = useState(Global.baseUrl)
    const [form] = Form.useForm()
    useEffect(() => {
        if (params.id) {
            baseApiRequest.getById(params.id).then(res => {
                if (res.success) {
                    setSelected(res.data)
                } else {
                    showFailMessage(res.msg)
                }
            })
        }
    }, [params.id])

    const apiObj = useMemo(() => {
        if (selected) {
            const apiTemp: ApiObjType = cloneDeep(selected) as any
            apiTemp.requestParams = getParsedJsonAsync(selected?.requestParams, {})
            return apiTemp
        }
        return null
    }, [selected])

    const requestParams = useMemo(() => {
        if (apiObj?.requestParams) {
            return {
                query: apiObj?.requestParams.query ? Object.keys(apiObj?.requestParams.query).map(key => {
                    return {
                        ...apiObj?.requestParams?.query?.[key as any],
                        name: key
                    }
                }) : [],
                param: apiObj?.requestParams.param ? Object.keys(apiObj?.requestParams.param).map(key => {
                    return {
                        ...apiObj?.requestParams?.param?.[key as any],
                        name: key
                    }
                }) : [],
                body: apiObj?.requestParams.body ? Object.keys(apiObj?.requestParams.body).map(key => {
                    return {
                        ...apiObj?.requestParams?.body?.[key as any],
                        name: key
                    }
                }) : []
            }
        }
    }, [apiObj])

    useEffect(()=>{
        if(apiObj?.defaultParams){
            form.setFieldsValue(getParsedJsonAsync(apiObj.defaultParams,{}))
        }
    },[apiObj,form])

    const {data} = useRequest(baseApiRequest.getList)

    const [modalVisible, setModalVisible] = useState(false)
    const [loading, setLoading] = useState(false)
    const [output, setOutput] = useState<AxiosResponse>()

    const handleTest = () => {
        form.validateFields().then(formData => {
            console.log(formData)
            const url = Object.keys(formData.param).reduce((total, cur) => {
                total = total.replace(`:${cur}`, formData.param[cur])
                return total
            }, apiObj?.requestPath || '')
            const config = axios.create({
                baseURL: basePath,
                timeout: 3 * 1000,
                withCredentials: true,
                method: (apiObj?.requestMethod as any) || 'get',
                // crossDomain: true
            })
            setModalVisible(true)
            setLoading(true)
            config.request({
                url,
                params: apiObj?.requestMethod.toLowerCase() === 'get' ? formData.query : formData.body
            }).then(res => {
                console.log(res)
                setOutput(res)
            }).catch((e) => {
                setOutput(e || {data: '500,未知错误，请检查控制台！'})
            }).finally(() => {
                setLoading(false)
            })
        })
    }

    return <Form form={form} labelCol={{flex: '100px 0 0'}}>
        <Form.Item label={'接口'}>
            <Select value={selected?.id} onChange={(id) => setSelected(data?.find(item => item.id === id))}
                    options={data?.map(item => ({label: `${item.apiName}（${item.requestPath}）`, value: item.id}))}/>
        </Form.Item>
        <Form.Item label={'请求地址'}>
            <MentionInput value={basePath}
                          onChange={setBasePath}
                          options={BaseUrlOptions}
            />
        </Form.Item>
        {requestParams && Object.keys(requestParams).map(key => {
            return <>
                {requestParams[key as keyof typeof requestParams].filter(item => item.name).length > 0 && <h3
                    style={{paddingLeft: '12px'}}
                >{key}参数</h3>}
                <Row>
                    {requestParams[key as keyof typeof requestParams].filter(item => item.name).map(item => {
                        return <Col span={12}>
                            <Form.Item
                                label={item.label}
                                name={[key, item.name]}
                                required={item.required}
                                rules={[{required: item.required, message: `"${item.label}"为必输项`}]}
                            >
                                <DynamicInputElement type={item.type || 'input'}/>
                            </Form.Item>
                        </Col>
                    })}
                </Row>
            </>
        })}
        <Row gutter={12} justify={"center"}>
            <Col>
                <Button onClick={()=>form.resetFields()}>清空</Button>
            </Col>
            <Col>
                <Button onClick={()=>{
                    form.resetFields()
                    form.setFieldsValue(getParsedJsonAsync(apiObj?.defaultParams,{}))
                }}>重置</Button>
            </Col>
            <Col>
                <Button type={"primary"} onClick={handleTest}>测试</Button>
            </Col>
        </Row>
        <Drawer width={'70vw'} title={'返回参数'} visible={modalVisible} onClose={() => setModalVisible(false)}>
            <Spin spinning={loading} tip={'请求中'}>
                {isString(output) && <div>{output}</div>}
                {isJsonObject(output) && <div>
                    <Tabs defaultActiveKey={'2'}>
                        <Tabs.TabPane key={'0'} tab={'request'}>
                            <code>
                                <pre style={{whiteSpace: 'pre-wrap', wordBreak: 'break-all'}}>
                                    {getStringifyJson(output.config, true)}
                                </pre>
                            </code>
                        </Tabs.TabPane>
                        <Tabs.TabPane key={'1'} tab={'header'}>
                            <code>
                                <pre style={{whiteSpace: 'pre-wrap', wordBreak: 'break-all'}}>
                                    {getStringifyJson(output.headers, true)}
                                </pre>
                            </code>
                        </Tabs.TabPane>
                        <Tabs.TabPane key={'2'} tab={'data'}>
                            <code>
                                <pre style={{whiteSpace: 'pre-wrap', wordBreak: 'break-all'}}>
                                    {getStringifyJson(output.data, true)}
                                </pre>
                            </code>
                        </Tabs.TabPane>
                        <Tabs.TabPane key={'3'} tab={'preview'}>
                            <iframe width={'100%'} height={'500px'} srcDoc={getStringifyJson(output.data, true)}/>
                        </Tabs.TabPane>
                    </Tabs>
                </div>}
            </Spin>
        </Drawer>
    </Form>
}

export default ApiTest