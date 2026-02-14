"""Component Registry - Fixed component library"""

ALLOWED_COMPONENTS = {
    "Button": {"props": ["variant", "size", "onClick", "disabled", "children", "type"]},
    "Card": {"props": ["title", "subtitle", "children"]},
    "Input": {"props": ["type", "placeholder", "value", "onChange", "disabled", "label"]},
    "Table": {"props": ["columns", "data", "onRowClick"]},
    "Modal": {"props": ["isOpen", "onClose", "title", "children"]},
    "Sidebar": {"props": ["items", "collapsed", "onToggle"]},
    "Navbar": {"props": ["title", "links", "actions"]},
    "Chart": {"props": ["type", "data", "title"]}
}

REQUIRED_IMPORT = "import { " + ", ".join(ALLOWED_COMPONENTS.keys()) + " } from './library';"

def get_component_schema():
    return {
        "components": ALLOWED_COMPONENTS,
        "import_statement": REQUIRED_IMPORT
    }

def get_component_examples():
    return {
        "Button": '<Button variant="primary" onClick={() => handleClick()}>Click</Button>',
        "Card": '<Card title="Title">Content</Card>',
        "Input": '<Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />',
        "Table": '<Table columns={[{key: "name", label: "Name"}]} data={[{name: "John"}]} />',
        "Modal": '<Modal isOpen={open} onClose={() => setOpen(false)} title="Title">Content</Modal>',
        "Sidebar": '<Sidebar items={[{label: "Home", icon: "🏠"}]} />',
        "Navbar": '<Navbar title="App" links={[{label: "Home", href: "#"}]} />',
        "Chart": '<Chart type="bar" data={{labels: ["A"], datasets: [{values: [10]}]}} />'
    }