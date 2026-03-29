import React, { useEffect, useRef } from 'react'
import * as d3 from 'd3'

function TreeView({ data }) {
  const svgRef = useRef()

  useEffect(() => {
    if (!data || !svgRef.current) return

    const width = svgRef.current.clientWidth
    const height = 600

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove()

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2},50)`)

    // Create tree layout
    const treeLayout = d3.tree().size([width - 100, height - 100])

    // Convert data to hierarchy
    const root = d3.hierarchy(data)
    const treeData = treeLayout(root)

    // Draw links
    g.selectAll('.link')
      .data(treeData.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkVertical()
        .x(d => d.x)
        .y(d => d.y)
      )
      .attr('fill', 'none')
      .attr('stroke', '#999')
      .attr('stroke-width', 2)

    // Draw nodes
    const nodes = g.selectAll('.node')
      .data(treeData.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x},${d.y})`)

    // Add circles
    nodes.append('circle')
      .attr('r', 30)
      .attr('fill', d => d.data.gender === 'male' ? '#87CEEB' : '#FFB6C1')
      .attr('stroke', '#333')
      .attr('stroke-width', 2)

    // Add text
    nodes.append('text')
      .attr('dy', '.31em')
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .text(d => d.data.name.split(' ')[0])

    // Add zoom behavior
    const zoom = d3.zoom()
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })

    svg.call(zoom)

  }, [data])

  return (
    <div className="w-full bg-gray-50 rounded-lg border border-gray-200">
      <svg
        ref={svgRef}
        className="w-full"
        style={{ minHeight: '600px' }}
      />
    </div>
  )
}

export default TreeView
