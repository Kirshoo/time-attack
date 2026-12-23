const CHECKPOINT_DRAW_LIMIT = 1000;

export const OverlayCanvasID = "checkpoint-gate-overlay";

export class GateOverlayRender {
	constructor(overlay_canvas) {
		this.canvas = overlay_canvas;
		this.checkpointCount = 0;
	}

	static async create(overlay_canvas) {
		const renderer = new GateOverlayRender(overlay_canvas);
		await renderer.init();
		return renderer;
	}

	async init() {
		// Making sure that WebGPU is supported
		if (!navigator.gpu) {
			console.error("[GOR] Need browser that supports WebGPU.");
			return;
		}

		const adapter = await navigator.gpu.requestAdapter();
		if (!adapter) {
			console.error("[GOR] Unable to receive an adapter.");
			return;
		}
		this.adapter = adapter;

		this.device = await this.adapter.requestDevice();
		const prefered_format = navigator.gpu.getPreferredCanvasFormat();

		this.context = this.canvas.getContext("webgpu");
		this.context.configure({
			device: this.device,
			format: prefered_format,
			alphaMode: "premultiplied",
		});

		this.shader = this.create_shader(this.device);

		this.matrixBuffer = this.device.createBuffer({
			size: 128,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
		});

		const checkpointData = new Float32Array([
			-0.5, 1.0, 0.0,
			-0.5, 0.0, 0.0,
			 0.5, 0.0, 0.0,
			 0.5, 1.0, 0.0,
		]);
		this.vertexBuffer = this.device.createBuffer({
			size: 4 * 3 * 4, // 4 * float32x3
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
		});
		this.device.queue.writeBuffer(this.vertexBuffer, 0, checkpointData);

		// Draw only one quad at the time
		const indexData = new Uint32Array([
			0, 1, 2,
			0, 2, 3,
		]);
		this.indexBuffer = this.device.createBuffer({
			size: indexData.byteLength,
			usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
		});
		this.device.queue.writeBuffer(this.indexBuffer, 0, indexData);

		this.instanceBuffer = this.device.createBuffer({
		  size: CHECKPOINT_DRAW_LIMIT * 3 * 3 * 4,
		  usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
		});

		this.layout = this.device.createBindGroupLayout({
			entries: [{
				binding: 0,
				visibility: GPUShaderStage.VERTEX,
				buffer: {
					type: "uniform",
					minBindingSize: 128,
				},
			}],
		});

		this.bindGroup = this.device.createBindGroup({
			layout: this.layout,
			entries: [{
				binding: 0,
				resource: {
					buffer: this.matrixBuffer,
					offset: 0,
					size: 128,
				},
			}],
		});

		this.pipeline = this.create_pipeline(this.device, this.shader, prefered_format, this.layout);
	}

	render() {
		if (!this.canvas.isConnected) return;

		const commandEncoder = this.device.createCommandEncoder();
		const textureView = this.context.getCurrentTexture().createView();

		const renderPass = commandEncoder.beginRenderPass({
			colorAttachments: [{
				view: textureView,
				clearValue: {
					r: 0,
					g: 0,
					b: 0,
					a: 0,
				},
				loadOp: "clear",
				storeOp: "store",
			}],
		});

		if (this.drawGates && this.checkpointCount > 0) {
			renderPass.setPipeline(this.pipeline);
			renderPass.setBindGroup(0, this.bindGroup);

			renderPass.setVertexBuffer(0, this.vertexBuffer);
			renderPass.setVertexBuffer(1, this.instanceBuffer);
			renderPass.setIndexBuffer(this.indexBuffer, "uint32");

			renderPass.drawIndexed(6, this.checkpointCount);
		}

		renderPass.end();

		this.device.queue.submit([commandEncoder.finish()]);
	}

	resize(reference_canvas) {
		this.canvas.width = reference_canvas.width;
		this.canvas.height = reference_canvas.height;
	}

	create_pipeline(device, shader, format, bindLayout) {
		return device.createRenderPipeline({
			label: "Time Attack checkpoint pipeline",
			layout: device.createPipelineLayout({
				bindGroupLayouts: [bindLayout],
			}),
			vertex: {
				module: shader,
				buffers: [{
					arrayStride: 3 * 4,
					stepMode: "vertex",
					attributes: [{
						shaderLocation: 0,
						offset: 0,
						format: "float32x3",
					}],
				}, {
					arrayStride: 3 * 3 * 4,
					stepMode: "instance",
					attributes: [{
						shaderLocation: 1,
						offset: 0 * 3 * 4,
						format: "float32x3",
					}, {
						shaderLocation: 2,
						offset: 1 * 3 * 4,
						format: "float32x3",
					}, {
						shaderLocation: 3,
						offset: 2 * 3 * 4,
						format: "float32x3",
					}],
				}],
			},
			fragment: {
				module: shader,
				targets: [{ 
					format,
					blend: {
						color: {
							operation: "add",
							srcFactor: "src-alpha",
							dstFactor: "one-minus-src-alpha",
						},
						alpha: {
							operation: "add",
							srcFactor: "one",
							dstFactor: "one-minus-src-alpha",
						},
					},
				}],
			},
			primitive: {
				topology: "triangle-list",
				cullMode: "none",
			},
			depthStencil: undefined,
		});
	}

	create_shader(device) {
		return device.createShaderModule({
			label: "Time Attack checkpoint overlay shader",
			code: /* wgsl */ `
				const CHECKPOINT_COLOR: vec4<f32> = vec4<f32>(0.1, 0.8, 0.2, 0.5);

				struct GlobalUniformBinder {
					view : mat4x4<f32>,
					proj : mat4x4<f32>,
				}

				@group(0) @binding(0)
				var<uniform> gubo: GlobalUniformBinder;

				@vertex
				fn vs(
					@location(0) vertex: vec3<f32>,
					@location(1) center: vec3<f32>,
					@location(2) right: vec3<f32>,
					@location(3) up: vec3<f32>
				) -> @builtin(position) vec4<f32> {
					let corner = center
						+ right * vertex.x
						+ up * vertex.y;

					return gubo.proj * gubo.view * vec4<f32>(corner, 1.0);
				}

				@fragment
				fn fs() -> @location(0) vec4<f32> {
					return CHECKPOINT_COLOR;
				}
			`,
		});
	}

	updateMatrices(view, projection) {
		const data = new Float32Array(32);

		data.set(view, 0);
		data.set(projection, 16);

		this.device.queue.writeBuffer(this.matrixBuffer, 0, data);
	}

	#formatCheckpointToInstanceData(checkpoint) {
		// Verify that orders corresponds to one in layout and shader
		// otherwise can lead to rendering bugs.
		return [...checkpoint.center, ...checkpoint.right.scale(checkpoint.width), ...checkpoint.up.scale(checkpoint.width)];
	}

	updateCheckpoints(checkpoints) {
		checkpoints = checkpoints.slice(0, CHECKPOINT_DRAW_LIMIT);

		const data = new Float32Array(
			checkpoints.flatMap(this.#formatCheckpointToInstanceData)
		);
		this.device.queue.writeBuffer(this.instanceBuffer, 0, data);
		this.checkpointCount = checkpoints.length;
	}

	updateCheckpointIndex(index, checkpoint) {
		if (index < 0 || index >= this.checkpointCount)
			return false;

		const offset = 36; // 3 * float32x3

		const data = new Float32Array(this.#formatCheckpointToInstanceData(checkpoint));
		this.device.queue.writeBuffer(this.instanceBuffer, index * offset, data);
		return true;
	}

	updateCheckpoint(checkpoint) {
		this.updateCheckpoints([checkpoint]);
	}
}

export class RendererManager {
	constructor() {
		this.gate_overlay_canvas = null;
		this.gate_renderer = null;

		this.is_initializing = false;
	}

	async init(canvas) {
		if (this.gate_renderer || this.is_initializing) return;
		this.is_initializing = true;

		this.reference_id = canvas.id;

		try {
			await this.#initializeOverlay(canvas);
			console.info("Gate Renderer Ready!");
		} catch (error) {
			console.error("Get Renderer encountered an error:", error)
		} finally {
			this.is_initializing = false;
		}
	}

	async #initializeOverlay(reference_canvas) {
		if (this.gate_renderer) return;

		this.gate_overlay_canvas = this.#getOverlayCanvas(reference_canvas);
		this.gate_renderer = new GateOverlayRender(this.gate_overlay_canvas);

		await this.gate_renderer.init();
	}

	tryGetReferenceCanvas() {
		const reference = document.getElementById(this.reference_id);
		return {exists: reference !== null, reference};
	}

	#getOverlayCanvas(reference_canvas) {
		let canvas = document.getElementById(OverlayCanvasID);
		if (!canvas) {
			canvas = document.createElement("canvas");
			canvas.id = OverlayCanvasID;
			canvas.style.pointerEvents = "none";

			this.#attachCanvas(reference_canvas, canvas);
		}

		return canvas;
	}

	#attachCanvas(reference_canvas, canvas) {
		reference_canvas.parentElement.insertBefore(canvas, reference_canvas.nextSibling);
		console.info("Overlay attached");
	}

	render() {
		if (!this.gate_renderer) return;

		this.gate_renderer.render();
	}

	updateMatrices(view, projection) {
		if (!this.gate_renderer) return;

		this.gate_renderer.updateMatrices(view, projection);
	}

	setDrawGates(value) {
		if (!this.gate_renderer) return;

		this.gate_renderer.drawGates = value;
	}

	updateCheckpoints(checkpoints) {
		if (!this.gate_renderer) return;

		this.gate_renderer.updateCheckpoints(checkpoints);
	}

	update() {
		const { exists, reference } = this.tryGetReferenceCanvas();
		if (!exists) return;
		
		this.gate_renderer.resize(reference);

		if (!this.gate_overlay_canvas || !this.gate_overlay_canvas.isConnected) {
			this.gate_overlay_canvas = this.gate_renderer.canvas;
			this.gate_overlay_canvas.id = OverlayCanvasID;
			this.#attachCanvas(reference, this.gate_overlay_canvas);
		}
	}
}