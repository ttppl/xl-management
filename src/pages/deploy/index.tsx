import {Button, Col, Layout, Popover, Row, Tree, TreeProps, Typography} from "antd";
import type {DataNode} from 'antd/es/tree';
import {useEffect, useMemo, useRef, useState} from "react";
import Terminal, {TerminalPanelImplRef} from "../../components/Terminal";
import {baseCommandRequest, CommandType} from "../../request/commandRequest";

const {Sider, Content} = Layout;

interface CommandsItemType {
    label: string
    value: string
    disabled?: boolean
    children: CommandsItemType[]
}

const formatCommandsToTreeData = (data: CommandType[]) => {
    return data.map(cmd => {
        return {
            ...cmd,
            title: cmd.name,
            key: cmd.id,
            disabled: cmd.disabled === 'Y',
            disableCheckbox: !cmd.command
        } as DataNode
    })
}


type CheckedNodesPositionsType = {
    node: CommandType & DataNode;
    pos: string;
}

/** 获取命令执行路径 */
const getBasePath = (data: CommandType[], position: number[]): string => {
    let paths: string[] = []
    for (const index of position) {
        if (data[index]) {
            paths.push(data[index].basePath)
            data = data[index].children || []
        } else {
            return ''
        }
    }
    return paths.filter(n => n).slice(-1)[0] || ''

}

function Deploy() {
    const [commands, setCommands] = useState<DataNode[]>([])

    useEffect(() => {
        baseCommandRequest.getList({parentId: 0, pageSize: 1000, orderBy: 'sortOrder,id'}).then(res => {
            if (res.success) {
                setCommands(formatCommandsToTreeData(res.data))
            }
        })
    }, [])

    const updateTreeData = (list: DataNode[], key: React.Key, children: DataNode[]): DataNode[] =>
        list.map(node => {
            if (node.key === key) {
                if (children.length < 1) {
                    return {
                        ...node,
                        isLeaf: true,
                    };
                }
                return {
                    ...node,
                    children,
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: updateTreeData(node.children, key, children),
                };
            }
            return node;
        });

    const handleLoadData = async ({key, children}: any) => {
        if (children) {
            return;
        }
        return baseCommandRequest.getList({parentId: key, pageSize: 1000, orderBy: 'sortOrder,id'}).then(res => {
            if (res.success) {
                setCommands(origin =>
                    updateTreeData(origin, key, formatCommandsToTreeData(res.data)),
                );
            } else {
                setCommands(origin =>
                    updateTreeData(origin, key, []),
                );
            }
        })
    }


    const terminal = useRef<TerminalPanelImplRef>()

    /** 执行命令 */
    const runCmd = (cmd: string) => {
        console.log('执行命令', cmd)
        terminal.current?.runCmd(cmd)
        return false
    }

    const [checkedNode, setCheckedNode] = useState<CheckedNodesPositionsType[]>([])

    const handleCheck: TreeProps['onCheck'] = (keys, e) => {
        setCheckedNode(e.checkedNodesPositions as any)
    }

    /** 命令内容 */
    const commandText = useMemo(() => {
        return checkedNode.map(n => {
            const path = getBasePath(commands as any, n.pos.split('-').slice(1).map(n => parseFloat(n)))
            if (path) {
                return [`mkdir -p ${path} && cd ${path}`, n.node.command].join(' && ')
            }
            return n.node.command

        }).filter(n => n).join(' && ')
    }, [checkedNode])

    /** 命令详情 */
    const commandDetail = useMemo(() => {
        return checkedNode.map(n => {
            const path = getBasePath(commands as any, n.pos.split('-').slice(1).map(n => parseFloat(n)))
            const command = [path, n.node.command].filter(n => n).join(' : ')
            if(command){
                return <div>{command}<span style={{fontSize:'12px',color:'grey',marginLeft:"10px"}}>{n.node.name}</span></div>
            }
        })
    }, [checkedNode])

    const handleRunCommand = () => {
        runCmd(commandText)
    }


    return <Layout>
        <Sider style={{minHeight: '70vh', backgroundColor: '#ffffff', position: 'relative'}}>
            <Tree.DirectoryTree
                showIcon={false}
                selectable={false}
                checkedKeys={checkedNode.map(n => n.node.key)}
                checkable
                multiple
                defaultExpandAll
                loadData={handleLoadData}
                treeData={commands}
                onCheck={handleCheck}
            />
        </Sider>
        <Content>
            <Row gutter={10} style={{padding: '10px', backgroundColor: '#ffffff'}}>
                <Col><Button onClick={() => setCheckedNode([])}>重置</Button></Col>
                <Col><Button type={"primary"} onClick={handleRunCommand}>执行命令</Button></Col>
            </Row>

            <Popover content={<div style={{whiteSpace: 'pre-wrap', padding: '10px', maxWidth: '70vw'}}>
                {commandDetail}
            </div>} title="命令预览" trigger={['click']}>
                <Typography.Text ellipsis={true} style={{padding: '10px'}}>
                    命令预览：{commandText}
                </Typography.Text>
            </Popover>
            <div style={{padding: '0 10px 10px 10px'}}>
                <Terminal ref={terminal}/>
            </div>
        </Content>
    </Layout>
}

export default Deploy
