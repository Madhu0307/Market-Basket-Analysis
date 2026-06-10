'use client';

import { useEffect, useRef } from 'react';
import { AssociationRule } from '@/lib/algorithms';
import * as d3 from 'd3';

interface NetworkGraphProps {
  rules: AssociationRule[];
}

export default function NetworkGraph({ rules }: NetworkGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || rules.length === 0) return;

    // Build node and link data
    const nodes = new Map<string, { id: string; group: number }>();
    const links: {
      source: string;
      target: string;
      value: number;
      lift: number;
    }[] = [];

    rules.slice(0, 50).forEach((rule, idx) => {
      const antecedent = rule.antecedent.join('+');
      const consequent = rule.consequent.join('+');

      if (!nodes.has(antecedent)) {
        nodes.set(antecedent, { id: antecedent, group: 1 });
      }
      if (!nodes.has(consequent)) {
        nodes.set(consequent, { id: consequent, group: 2 });
      }

      links.push({
        source: antecedent,
        target: consequent,
        value: rule.confidence * 100,
        lift: rule.lift,
      });
    });

    const nodeArray = Array.from(nodes.values());

    // Set up SVG dimensions
    const width = svgRef.current.clientWidth;
    const height = 500;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    // Create SVG
    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create simulation
    const simulation = d3
      .forceSimulation(nodeArray as any)
      .force(
        'link',
        d3.forceLink(links as any).id((d: any) => d.id).distance(100)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Create links
    const linkElements = svg
      .append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', 'hsl(var(--color-primary))')
      .attr('stroke-opacity', 0.3)
      .attr('stroke-width', (d: any) => Math.sqrt(d.value) / 5);

    // Create nodes
    const nodeElements = svg
      .append('g')
      .selectAll('circle')
      .data(nodeArray)
      .join('circle')
      .attr('r', 20)
      .attr('fill', (d: any) =>
        d.group === 1 ? 'hsl(var(--color-primary))' : 'hsl(var(--color-accent))'
      )
      .attr('opacity', 0.8)
      .call(
        d3
          .drag()
          .on('start', dragStarted)
          .on('drag', dragged)
          .on('end', dragEnded)
      );

    // Create labels
    const labelElements = svg
      .append('g')
      .selectAll('text')
      .data(nodeArray)
      .join('text')
      .text((d: any) => d.id.substring(0, 15))
      .attr('text-anchor', 'middle')
      .attr('dy', '0.3em')
      .attr('font-size', '11px')
      .attr('fill', 'hsl(var(--color-card))')
      .attr('pointer-events', 'none');

    // Update positions on simulation tick
    simulation.on('tick', () => {
      linkElements
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      nodeElements.attr('cx', (d: any) => d.x).attr('cy', (d: any) => d.y);

      labelElements.attr('x', (d: any) => d.x).attr('y', (d: any) => d.y);
    });

    // Drag functions
    function dragStarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragEnded(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [rules]);

  return (
    <div className="p-6 bg-card border border-border rounded-lg space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-foreground">
          Product Association Network
        </h3>
        <p className="text-sm text-muted-foreground">
          Drag nodes to explore relationships (showing top 50 rules)
        </p>
      </div>

      <div className="bg-muted/30 rounded-lg overflow-hidden">
        <svg
          ref={svgRef}
          className="w-full"
          style={{ minHeight: '500px', background: 'hsl(var(--color-background))' }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-primary" />
          <span className="text-muted-foreground">Antecedent Items</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-accent" />
          <span className="text-muted-foreground">Consequent Items</span>
        </div>
      </div>
    </div>
  );
}
