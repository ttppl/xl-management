import {Button, Col, Layout, Popover, Row, Tree, TreeProps, Typography} from "antd";
import type {DataNode} from 'antd/es/tree';
import {useEffect, useMemo, useRef, useState} from "react";
import {getParaValueObj} from "../../request/parameterRequest";
import Terminal, {TerminalPanelImplRef} from "../../components/Terminal";

const {Sider, Content} = Layout;

interface CommandsItemType {
    label: string
    value: string
    disabled?: boolean
    children: CommandsItemType[]
}

function Deploy() {
    const [commands, setCommands] = useState<CommandsItemType[]>([])

    const formatCommands = useMemo<DataNode[]>(() => {
        const getFormatCommands = (cmds: CommandsItemType[], upIndex?: number) => {
            return cmds.map(({children, ...cmd}, index) => {
                const res: DataNode = {
                    title: cmd.label,
                    key: [upIndex, index].filter(n => n || n === 0).join('-'),
                    ...cmd
                }
                if ((children?.length || 0) > 0) {
                    res.children = getFormatCommands(children, index)
                }
                return res
            })
        }
        return getFormatCommands(commands)
    }, [commands])
    useEffect(() => {
        getParaValueObj<any>('management_command_list').then(res => {
            if (res) {
                setCommands(res)
            }
        })
    }, [])

    const terminal = useRef<TerminalPanelImplRef>()

    /** 执行命令 */
    const runCmd = (cmd: string) => {
        console.log('执行命令', cmd)
        terminal.current?.runCmd(cmd)
        return false
    }

    const [checkedNode, setCheckedNode] = useState<(CommandsItemType & DataNode)[]>([])

    const handleCheck: TreeProps['onCheck'] = (keys, e) => {
        setCheckedNode(e.checkedNodes as any)
    }

    const handleRunCommand = () => {
        runCmd(checkedNode.map(n => n.value).join(' && '))
    }


    return <Layout>
        <Sider style={{minHeight: '70vh', backgroundColor: '#ffffff', position: 'relative'}}>
            <Tree.DirectoryTree
                showIcon={false}
                selectable={false}
                checkedKeys={checkedNode.map(n => n.key)}
                checkable
                multiple
                defaultExpandAll
                treeData={formatCommands}
                onCheck={handleCheck}
            />
        </Sider>
        <Content>
            <Row gutter={10} style={{padding: '10px', backgroundColor: '#ffffff'}}>
                <Col><Button onClick={() => setCheckedNode([])}>重置</Button></Col>
                <Col><Button type={"primary"} onClick={handleRunCommand}>执行命令</Button></Col>
            </Row>

            <Popover content={<div style={{whiteSpace: 'pre-wrap', padding: '10px'}}>
                {checkedNode.map(n => `${n.title} : ${n.value}`).join('\n')}
            </div>} title="命令预览" trigger={['click']}>
                <Typography.Text ellipsis={true} style={{ padding: '10px'}}>
                    命令预览：{checkedNode.map(n => n.value).join(' &&')}
                </Typography.Text>
            </Popover>
            <div style={{padding: '0 10px 10px 10px'}}>
                <Terminal ref={terminal}/>
            </div>
        </Content>
    </Layout>
}

export default Deploy