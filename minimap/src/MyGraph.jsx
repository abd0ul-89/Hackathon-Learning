import "@react-sigma/core/lib/style.css";
import Graph from "graphology";
import { SigmaContainer, useLoadGraph, useRegisterEvents, useSigma, useCamera } from "@react-sigma/core";
import { circlepack, circular, random } from "graphology-layout";
import { useEffect, useState } from "react";
import occupationalGroups from "./assets/dataset/occupation_groups.js";
import hierarchy from "./assets/dataset/occupation_hierarchy.js";
import occupations from "./assets/dataset/occupations.js";
import { useSearchStore } from "./store.jsx";

export const LoadGraph = () => {
  const sigma = useSigma()
  const sigmaCam = sigma.getCamera()
  const camera = useCamera()
  const loadGraph = useLoadGraph();
  const eventRegistry = useRegisterEvents()
  const {query, groupsToView} = useSearchStore();
  


  useEffect(() => {
    const graph = new Graph();
    // sigmaCam.setState()
    for(let group of occupationalGroups){
        graph.addNode( `${group.CODE}`, { size: group.CODE[0] !== "I"? 20/group.CODE.length: 20/(group.CODE.length-1)  , label: group.PREFERREDLABEL, color: `` });
    }
    for(let occupation of occupations){
      graph.addNode(`${occupation.CODE}`, {size: 20/(occupation.CODE.length-1), label: occupation.PREFERREDLABEL})
    }
    
    const positions = circlepack(graph, { scale: 50 });
    graph.forEachNode((node) => {
        graph.setNodeAttribute(node, "x", positions[node].x);
        graph.setNodeAttribute(node, "y", positions[node].y);
    });
    // graph.addNode('main', {size: 20, label: 'Occupations', color: 'blue', x: 0, y: 0})
   
  for( let group of occupationalGroups){
     group.CODE.length > 1 && !(group.CODE.length === 2 && isNaN(group.CODE[0])) ? 
     graph.addEdge(
      group.CODE, 
      group.CODE.slice(0,-1), 
      {label: group.CODE, size: 2, color: "lightblue"},)
      :null
  }
  //Search
  if(query){
    console.log(query);
    
    camera.gotoNode(query, { duration: 1000 });
        graph.setNodeAttribute(query, "color", "red")
        setTimeout(() => {
          camera.zoomIn({duration: 500})
        }, 900);
        if(query.length > 2)
        setTimeout(() => {
          camera.zoomIn({duration: 500})
        }, 900);
        setTimeout(() => {
          camera.zoomIn({duration: 500})
        }, 1700);
  }
  console.log(groupsToView)
  if(groupsToView.length >0){
    let nodes = graph.nodes()
    let passed = []
    let failed = []
    groupsToView.map(a => passed.push(nodes.filter(b => b.startsWith(a) )) )
    console.log(passed)
    }
  


  eventRegistry({
    clickNode: ({ node })=> {
      const liveGraph = sigma.getGraph();

      camera.gotoNode(node, { duration: 1000 });
      setTimeout(() => {
        camera.zoomIn({duration: 500})
      }, 900);

      const unConnected = [...liveGraph.nodes()].filter(nod => !nod.startsWith(node))
      unConnected.forEach(nod => liveGraph.setNodeAttribute(nod, "hidden", true))

      const connected = [...liveGraph.nodes()].filter(nod => nod.startsWith(node))
      connected.forEach(nod => liveGraph.edges(nod).forEach(edge => liveGraph.setEdgeAttribute(edge,  "size", 10) ))

      
      liveGraph.setNodeAttribute(node, "color", "black")
    },
  })
  
    loadGraph(graph);
  }, [loadGraph, query, groupsToView]);


  return null;
};

export const MyGraph = () => {
  return (
    <SigmaContainer 
      className="w-full h-screen" 
      style={{backgroundColor: "lightcyan"}}
      settings={{
      minCameraRatio: 0.07,  
      maxCameraRatio: 0.93    
      }}
    >
      <LoadGraph />
    </SigmaContainer>
  );
};