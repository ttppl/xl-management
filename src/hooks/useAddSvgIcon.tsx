import {Button, Col, Form, Input, Modal, Row, Select, Upload} from "antd";
import Icon from "../components/Icon";
import useRequest from "./useRequest";
import {baseSelectOptionRequest} from "../request/selectOptionRequest";
import {getParsedJsonAsync} from "../utils/common";
import styles from '../styles/modal.module.scss'
import {FileType, uploadFile, UploadFileType} from "../request/fileRequest";
import {UploadFile} from "antd/lib/upload/interface";
import {showFailMessage} from "../utils/message";
import ColumnBooleanSelector from "../components/form/ColumnBooleanSelector";
import TextArea from "antd/es/input/TextArea";
import {baseSvgIconRequest, SvgIconType} from "../request/svgIconRequest";

function SvgIconAddModal({onChange}: { onChange: (files: SvgIconType) => void }) {

    const [form] = Form.useForm<SvgIconType>()


    const handleSubmit = async () => {
        const svgFormData = await form.validateFields()
        baseSvgIconRequest.add(svgFormData).then(res=>{
            if(res.success){
                onChange(res.data.model)
            }else {
                showFailMessage(res.msg||'图标添加失败')
            }
        })
    }

    const handleReset = () => {
        form.resetFields()
    }


    return <Form form={form} labelCol={{flex:'80px 0 0'}}>
        <Form.Item name={'name'} label="图标名称" rules={[{required: true, message: '名称不能为空'}]}>
            <Input/>
        </Form.Item>
        <Form.Item name={'description'} label="图标描述">
            <Input/>
        </Form.Item>
        <Form.Item labelCol={{span:24}} name={'svgText'} label={'图标文本'} rules={[{required: true, message: '图标文本不能为空'}]}>
            <TextArea rows={3}/>
        </Form.Item>
        <Row style={{padding: '16px'}} gutter={16} justify={"center"}>
            <Col>
                <Button onClick={handleReset}>重置</Button>
            </Col>
            <Col>
                <Button onClick={handleSubmit} type="primary">确定</Button>
            </Col>
        </Row>
    </Form>
}

function useAddSvgIcon() {
    const showFormModal = (): Promise<SvgIconType> => {
        return new Promise((resolve) => {
            const modal = Modal.info({
                title: '新增图标',
                content: <SvgIconAddModal onChange={(svgIcon) => {
                    modal.destroy()
                    resolve(svgIcon)
                }}/>,
                icon: null,
                closable: true,
                wrapClassName: styles.noFooterModal
            })
        })
    }

    return {showFormModal}
}

export default useAddSvgIcon