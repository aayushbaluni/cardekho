import { createServerClient } from "../../supabase/server";
import type { Checkpoint, CheckpointMetadata } from "@langchain/langgraph";

interface CheckpointTuple {
  config: { configurable: { thread_id: string; checkpoint_id: string } };
  checkpoint: Checkpoint;
  metadata: CheckpointMetadata;
  parentConfig?: { configurable: { thread_id: string; checkpoint_id: string } };
}

export class SupabaseSaver {
  private supabase;

  constructor() {
    this.supabase = createServerClient();
  }

  async getTuple(config: { configurable: { thread_id: string; checkpoint_id?: string } }): Promise<CheckpointTuple | undefined> {
    const { thread_id, checkpoint_id } = config.configurable;

    let query = this.supabase
      .from("agent_checkpoints")
      .select("*")
      .eq("thread_id", thread_id);

    if (checkpoint_id) {
      query = query.eq("checkpoint_id", checkpoint_id);
    } else {
      query = query.order("created_at", { ascending: false }).limit(1);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) return undefined;

    const row = data[0];
    return {
      config: { configurable: { thread_id: row.thread_id, checkpoint_id: row.checkpoint_id } },
      checkpoint: row.checkpoint as Checkpoint,
      metadata: (row.metadata || {}) as CheckpointMetadata,
      parentConfig: row.parent_id
        ? { configurable: { thread_id: row.thread_id, checkpoint_id: row.parent_id } }
        : undefined,
    };
  }

  async *list(
    config: { configurable: { thread_id: string } },
    options?: { limit?: number; before?: { configurable: { checkpoint_id: string } } }
  ): AsyncGenerator<CheckpointTuple> {
    const { thread_id } = config.configurable;
    
    let query = this.supabase
      .from("agent_checkpoints")
      .select("*")
      .eq("thread_id", thread_id)
      .order("created_at", { ascending: false });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data } = await query;
    if (!data) return;

    for (const row of data) {
      yield {
        config: { configurable: { thread_id: row.thread_id, checkpoint_id: row.checkpoint_id } },
        checkpoint: row.checkpoint as Checkpoint,
        metadata: (row.metadata || {}) as CheckpointMetadata,
        parentConfig: row.parent_id
          ? { configurable: { thread_id: row.thread_id, checkpoint_id: row.parent_id } }
          : undefined,
      };
    }
  }

  async put(
    config: { configurable: { thread_id: string; checkpoint_id?: string } },
    checkpoint: Checkpoint,
    metadata: CheckpointMetadata
  ): Promise<{ configurable: { thread_id: string; checkpoint_id: string } }> {
    const thread_id = config.configurable.thread_id;
    const checkpoint_id = checkpoint.id || crypto.randomUUID();

    const existing = await this.getTuple(config);

    await this.supabase.from("agent_checkpoints").upsert({
      thread_id,
      checkpoint_id,
      parent_id: existing?.config.configurable.checkpoint_id || null,
      checkpoint: checkpoint as unknown as Record<string, unknown>,
      metadata: metadata as unknown as Record<string, unknown>,
    });

    return { configurable: { thread_id, checkpoint_id } };
  }
}
