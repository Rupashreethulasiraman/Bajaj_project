
import { NextResponse } from 'next/server';

const USER_ID = "rupashreethulasiraman_23012006"; 
const EMAIL = "nt4073@srmist.edu.in";
const ROLL_NUMBER = "RA2311003020037";

export async function OPTIONS() {
    return NextResponse.json({}, {
        status: 200,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        },
    });
}

export async function POST(request) {
    try {
        const body = await request.json();
        const data = body.data || [];

        let invalid_entries = [];
        let duplicate_edges = [];
        let trackedConnections = new Set();
        let childToParentDirectory = new Map(); // child -> parent
        let childrenMap = new Map(); // parent -> [children]
        let nodes = new Set();

        
        for (let str of data) {
            let s = str.trim();
            
            
            if (!/^[A-Z]->[A-Z]$/.test(s) || s[0] === s[3]) {
                invalid_entries.push(str);
                continue;
            }

            if (trackedConnections.has(s)) {
                duplicate_edges.push(s);
                continue;
            }
            trackedConnections.add(s);
            
            let parent = s[0];
            let child = s[3];
            nodes.add(parent);
            nodes.add(child);

            
            if (childToParentDirectory.has(child)) {
                continue;
            }
            
            childToParentDirectory.set(child, parent);
            if (!childrenMap.has(parent)) childrenMap.set(parent, []);
            childrenMap.get(parent).push(child);
        }

        let visited = new Set();
        let total_trees = 0;
        let total_cycles = 0;
        let largest_tree_root = null;
        let max_tree_depth = 0;
        let hierarchies = [];

        function buildSubtree(node) {
            visited.add(node);
            let obj = {};
            let depth = 1;
            let children = childrenMap.get(node) || [];
            for (let child of children) {
                let res = buildSubtree(child);
                obj[child] = res.obj;
                depth = Math.max(depth, 1 + res.depth);
            }
            return { obj, depth };
        }

        let trueRoots = [...nodes].filter(n => !childToParentDirectory.has(n));
        trueRoots.sort(); // lexicographical tie-breaker

        for (let r of trueRoots) {
            let res = buildSubtree(r);
            hierarchies.push({
                root: r,
                tree: { [r]: res.obj },
                depth: res.depth
            });
            total_trees++;
            if (res.depth > max_tree_depth) {
                max_tree_depth = res.depth;
                largest_tree_root = r;
            } else if (res.depth === max_tree_depth && max_tree_depth > 0) {
                if (!largest_tree_root || r < largest_tree_root) {
                    largest_tree_root = r;
                }
            }
        }
        let unvisited = [...nodes].filter(n => !visited.has(n));
        while (unvisited.length > 0) {
            let start = unvisited[0];
            let curr = start;
            let cycleNodes = [];
            
            while (!visited.has(curr)) {
                visited.add(curr);
                cycleNodes.push(curr);
                curr = childToParentDirectory.get(curr);
            }
            
            cycleNodes.sort(); 
            hierarchies.push({
                root: cycleNodes[0],
                tree: {},
                has_cycle: true
            });
            total_cycles++;
            unvisited = [...nodes].filter(n => !visited.has(n));
        }
        const responseData = {
            "user id": USER_ID,
            "email id": EMAIL,
            "college roll number": ROLL_NUMBER,
            "hierarchies": hierarchies,
            "invalid entries": invalid_entries,
            "duplicate_edges": duplicate_edges,
            "summary": {
                "total_trees": total_trees,
                "total_cycles": total_cycles,
                "largest_tree_root": largest_tree_root
            }
        };

        return NextResponse.json(responseData, {
            status: 200,
            headers: { 'Access-Control-Allow-Origin': '*' }
        });

    } catch (error) {
        return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
    }
}