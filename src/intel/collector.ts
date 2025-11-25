import { EventEmitter } from 'events';
import { IntelData, IntelSource } from './schemas.js';
import { randomUUID } from 'crypto';

export class IntelCollector extends EventEmitter {
  private intelDatabase: Map<string, IntelData> = new Map();
  private sources: Map<string, IntelSource> = new Map();
  private correlationEngine: Map<string, Set<string>> = new Map();

  registerSource(source: IntelSource): void {
    this.sources.set(source.id, source);
    this.emit('source:registered', source);
  }

  ingest(sourceId: string, content: Record<string, unknown>, tags: string[], priority: IntelData['priority']): string {
    const source = this.sources.get(sourceId);
    if (!source) {
      throw new Error(`Unknown source: ${sourceId}`);
    }

    const intel: IntelData = {
      id: randomUUID(),
      timestamp: Date.now(),
      source,
      content,
      tags,
      priority,
      verified: false,
      correlationIds: [],
    };

    this.intelDatabase.set(intel.id, intel);
    this.correlate(intel);
    this.emit('intel:ingested', intel);

    return intel.id;
  }

  private correlate(newIntel: IntelData): void {
    const correlations = new Set<string>();

    for (const [existingId, existingIntel] of this.intelDatabase) {
      if (existingId === newIntel.id) continue;

      const tagOverlap = newIntel.tags.filter(tag => existingIntel.tags.includes(tag));
      const timeWindow = Math.abs(newIntel.timestamp - existingIntel.timestamp);

      if (tagOverlap.length >= 2 || (tagOverlap.length >= 1 && timeWindow < 3600000)) {
        correlations.add(existingId);

        if (!this.correlationEngine.has(existingId)) {
          this.correlationEngine.set(existingId, new Set());
        }
        this.correlationEngine.get(existingId)!.add(newIntel.id);
      }
    }

    if (correlations.size > 0) {
      newIntel.correlationIds = Array.from(correlations);
      this.correlationEngine.set(newIntel.id, correlations);
      this.emit('intel:correlated', { intelId: newIntel.id, correlations: Array.from(correlations) });
    }
  }

  verify(intelId: string, verified: boolean): void {
    const intel = this.intelDatabase.get(intelId);
    if (!intel) return;

    intel.verified = verified;
    this.emit('intel:verified', { intelId, verified });
  }

  query(filters: {
    sourceType?: IntelSource['type'];
    priority?: IntelData['priority'];
    tags?: string[];
    verified?: boolean;
    since?: number;
  }): IntelData[] {
    return Array.from(this.intelDatabase.values()).filter(intel => {
      if (filters.sourceType && intel.source.type !== filters.sourceType) return false;
      if (filters.priority && intel.priority !== filters.priority) return false;
      if (filters.verified !== undefined && intel.verified !== filters.verified) return false;
      if (filters.since && intel.timestamp < filters.since) return false;
      if (filters.tags) {
        const hasAllTags = filters.tags.every(tag => intel.tags.includes(tag));
        if (!hasAllTags) return false;
      }
      return true;
    });
  }

  getCorrelations(intelId: string): string[] {
    const correlations = this.correlationEngine.get(intelId);
    return correlations ? Array.from(correlations) : [];
  }

  getStats() {
    return {
      totalIntel: this.intelDatabase.size,
      sources: this.sources.size,
      verified: Array.from(this.intelDatabase.values()).filter(i => i.verified).length,
      correlations: this.correlationEngine.size,
    };
  }
}
