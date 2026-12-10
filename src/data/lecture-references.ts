interface Takeaway {
  id: string;
  title: string;
  text: string;
  slides?: readonly number[];
}

interface LectureReference {
  takeaways: readonly Takeaway[];
  related: readonly { week: number; label: string; target: string }[];
}

export const lectureReferences: Readonly<Record<number, LectureReference>> = {
  1: {
    takeaways: [
      {
        id: 'production-friction',
        title: 'Start with the production problem',
        text: 'Describe what should happen, what actually happens, who is affected, and where the difference first appears. A broken handoff, a repeated manual step, and a rendering bottleneck each need different evidence.',
        slides: [42, 79],
      },
      {
        id: 'four-lenses',
        title: 'Use the four lenses',
        text: 'Constraints set the limits. Systems expose the people, tools, data, and handoffs involved. Leverage asks which change will help repeatedly. Throughput measures whether work moves more reliably, using time, errors, retries, or rework.',
        slides: [80, 111],
      },
      {
        id: 'remedy-handoff',
        title: 'Example from Remedy’s environment pipeline',
        text: 'The case study follows modular layouts between Maya and the engine. Reusing shared instance data and refreshing engine data in Maya shortened the feedback loop. Track how often artists must switch tools before they can judge a change.',
        slides: [98, 99],
      },
      {
        id: 'capture-to-engine',
        title: 'Measure through to an engine-ready asset',
        text: 'In the Resident Evil 7 case, photogrammetry sped up the initial capture workflow. The measure that matters for production is elapsed time from the physical subject to the validated in-engine asset.',
        slides: [104, 108],
      },
    ],
    related: [{ week: 2, label: 'Trace an asset handoff', target: 'asset-handoff' }, { week: 10, label: 'Measure a performance change', target: 'controlled-optimization' }],
  },
  2: {
    takeaways: [
      {
        id: 'asset-handoff',
        title: 'Check what actually arrives in engine',
        text: 'An asset carries shape, textures, material inputs, and settings. Before exporting from Maya, record the objects, file, units, orientation, normals, UVs, and material regions. After importing, inspect the Unreal asset and its settings in a representative scene.',
        slides: [4, 52, 53],
      },
      {
        id: 'earliest-difference',
        title: 'Find the earliest confirmed difference',
        text: 'Compare the same property in the source asset, export settings, interchange file, import settings, and engine setup. Mark uninspected stages as unresolved. For example, recomputed engine normals can hide a problem in the exported data.',
        slides: [58, 62, 73],
      },
      {
        id: 'texel-density',
        title: 'Worked example with texel density',
        text: 'If one meter of surface spans 512 texels, its density is 512 texels per meter. Stretch the same texture coverage across two meters and it falls to 256. Use the intended camera distance and asset role to decide whether that change is acceptable.',
        slides: [83, 84],
      },
      {
        id: 'verify-repair',
        title: 'Verify the repair against the original symptom',
        text: 'Reproduce the failure, record the expected and observed states, make one change, and repeat the same test. Keep the result and any exception so another artist can check it or turn it into a tool rule.',
        slides: [102, 110],
      },
    ],
    related: [{ week: 3, label: 'Automate a repeatable check', target: 'automation-workflow' }, { week: 4, label: 'Compose an asset in USD', target: 'usd-composition' }],
  },
  3: {
    takeaways: [
      {
        id: 'automation-workflow',
        title: 'Separate inspection from repair',
        text: 'Start with one input, a testable rule, and a clear report. Have Validate preview only. Enable Apply after a successful inspection, then verify the result independently and give the artist a way to undo the change.',
        slides: [7, 95, 108],
      },
      {
        id: 'python-hosts',
        title: 'Pick the Python host by what the script needs',
        text: 'Use ordinary Python for calculations, files, and JSON. Use Maya’s Python runtime for Maya-specific modules, and run an interactive tool inside Maya when it needs the current scene or selection.',
        slides: [15, 83],
      },
      {
        id: 'file-validation',
        title: 'Work from the project root',
        text: 'Keep paths relative to a known root and express rules in shared JSON. Load the rule, compare it with the observed files, and report missing folders and proposed moves before changing anything on disk.',
        slides: [63, 67, 68],
      },
      {
        id: 'uv-scale-example',
        title: 'Worked example with a UV scale correction',
        text: 'Measure density as the square root of UV area divided by world-space surface area, times the texture width. If the approved density is 512 and the target is 256, multiply UV coordinates relative to the pivot by 2, then measure the target again.',
        slides: [98, 104, 108],
      },
    ],
    related: [{ week: 2, label: 'Define the asset rule first', target: 'verify-repair' }, { week: 7, label: 'Build a read-only Unreal check', target: 'unreal-validation' }],
  },
  4: {
    takeaways: [
      {
        id: 'maya-command-api',
        title: 'Choose the right Maya interface',
        text: 'Use maya.cmds to script familiar editor commands and query a scene. Use OpenMaya API 2.0 when the task calls for direct access to Maya’s objects or data structures. Start by reporting one property from a known scene.',
      },
      {
        id: 'usd-composition',
        title: 'Compose a USD stage from smaller assets',
        text: 'A scene can assemble reusable boxes, pallets, and racks. Keep asset metadata, visible geometry, and collision geometry separate when different tools or people need to work on them.',
      },
      {
        id: 'stage-inspection',
        title: 'Inspect the composed result after a change',
        text: 'Prototype with one asset before building a larger stage. Change one source file or reference, then reopen or inspect the stage and check that the intended object changes once, in the expected place.',
      },
    ],
    related: [{ week: 2, label: 'Compare interchange and import', target: 'earliest-difference' }, { week: 12, label: 'Separate logic from DCC adapters', target: 'portable-tool-core' }],
  },
  5: {
    takeaways: [
      {
        id: 'direction-and-distance',
        title: 'Get direction and distance from a displacement',
        text: 'Subtract start from target. A displacement of (3, 4, 0) has length 5 and unit direction (0.6, 0.8, 0). If the two positions coincide, there is no direction to normalize.',
        slides: [18, 21],
      },
      {
        id: 'dot-and-cross-products',
        title: 'Use dot for alignment and cross for a normal',
        text: 'With unit vectors, the dot product is the cosine of the angle. Forward (1, 0, 0) dotted with (0.6, 0.8, 0) gives 0.6, so the target is in front. The cross product gives a perpendicular vector when the inputs aren’t parallel. Swapping them reverses it.',
        slides: [39, 46, 51],
      },
      {
        id: 'transform-order',
        title: 'Pick a coordinate space and check transform order',
        text: 'Compare vectors in the same coordinate frame. Translation changes a point but has no effect on a direction. Starting at x = 1, scaling by 2 then translating by 3 gives x = 5. Translating first gives x = 8.',
        slides: [68, 79, 96],
      },
      {
        id: 'rotation-interpolation',
        title: 'Check how the rotation interpolates',
        text: 'Euler angles are useful controls, but their axes can align and lose an independent degree of freedom. Unit quaternions represent rotations and support interpolation between orientations. Inspect the intermediate pose as well as the endpoints.',
        slides: [103, 105, 109],
      },
    ],
    related: [{ week: 6, label: 'Apply the math to a joint chain', target: 'fk-and-ik' }, { week: 9, label: 'Use alignment in a material mask', target: 'directional-coverage' }],
  },
  6: {
    takeaways: [
      {
        id: 'rotation-and-interpolation',
        title: 'Diagnose a rotation problem before changing the rig',
        text: 'Euler rotation order affects how the channels combine. When two axes align, the controls lose an independent degree of freedom. Use orientation interpolation where appropriate and check the path the pose takes between keys.',
      },
      {
        id: 'fk-and-ik',
        title: 'Use FK for arcs and IK for contact',
        text: 'Forward kinematics moves the joints from parent to child. Inverse kinematics starts with a target for the end effector and solves for the joint angles. For a planted hand, move the body and verify that the hand stays at the target and the elbow bends as intended.',
      },
      {
        id: 'constraints-and-skinning',
        title: 'Separate joint motion from mesh deformation',
        text: 'A point constraint follows position, an orient constraint follows rotation, and a pole vector controls the bend direction of an IK chain. Skinning weights control how much each joint influences a vertex. Check the joint motion first, then inspect the mesh at a strong twist.',
      },
    ],
    related: [{ week: 5, label: 'Review coordinate frames and rotations', target: 'transform-order' }, { week: 12, label: 'Make a rig or tool easier to hand off', target: 'handoff-test' }],
  },
  7: {
    takeaways: [
      {
        id: 'actors-and-assets',
        title: 'Ask for the right Unreal selection',
        text: 'The Outliner selects actor instances in the level. The Content Browser selects reusable assets. An actor check can report label and class. An asset check can report name, class, and object path.',
        slides: [13, 17, 24],
      },
      {
        id: 'unreal-validation',
        title: 'Turn a naming rule into a read-only report',
        text: 'Filter the selected assets to textures. For a normal-map naming rule, check textures ending in _Normal and report any mismatch between their compression setting and the expected one. An Unreal object path is distinct from the corresponding filesystem path.',
        slides: [29, 32, 35],
      },
      {
        id: 'artist-tool-review',
        title: 'Test the artist’s task without coaching',
        text: 'Give a tester a goal and watch where they hesitate. If they stop at “Destination,” record that behavior before deciding why. Show the affected folder and assets in the tool, then ask a fresh tester to run the same task.',
        slides: [66, 96, 99],
      },
    ],
    related: [{ week: 3, label: 'Keep validation and repair separate', target: 'automation-workflow' }, { week: 12, label: 'Design for the next maintainer', target: 'portable-tool-core' }],
  },
  8: {
    takeaways: [
      {
        id: 'shader-data-path',
        title: 'Trace one calculation from input to pixel',
        text: 'UV coordinates tell the shader where to sample a texture. For a tint, multiply sampled RGB by a tint color. In Unreal the same operation is Texture Sample RGB into Multiply with a Tint parameter. A material instance can change that parameter while reusing the graph.',
        slides: [6, 17, 19],
      },
      {
        id: 'mask-and-lerp',
        title: 'Preview the mask before blending',
        text: 'In the class example, SmoothStep maps the U coordinate between 0.25 and 0.75 to a blend weight. Connect it to Lerp’s Alpha, with shadow color at A and tint at B. Inspect the weight alone first so you can separate a mask problem from a color problem.',
        slides: [22, 25],
      },
      {
        id: 'moving-water-uvs',
        title: 'Worked example with moving water UVs',
        text: 'Scale the UVs for tiling, add Time × Speed to U, then sample the brush texture at the resulting coordinates. Its red channel can drive the blend between two water colors. Compare three speeds from the same camera before building calm and exposed variants.',
        slides: [38, 42, 57],
      },
    ],
    related: [{ week: 9, label: 'Choose parameters and reusable layers', target: 'material-parameter-scope' }, { week: 10, label: 'Measure a rendering cost', target: 'profiling-tools' }],
  },
  9: {
    takeaways: [
      {
        id: 'material-parameter-scope',
        title: 'Choose the scope before exposing a parameter',
        text: 'Use a material instance for a reusable look, a dynamic material instance for values that change during play, a Material Parameter Collection for shared scene values, and Custom Primitive Data for supported per-component variation. Use static switches for choices that need distinct shader variants.',
        slides: [8, 10],
      },
      {
        id: 'painted-weights',
        title: 'Inspect painted weights and coordinates separately',
        text: 'Vertex color channels can store blend weights. Preview those weights before tuning the material. To test coordinate space, translate the mesh. A UV-mapped pattern follows the mesh. A world-projected pattern stays fixed in the scene.',
        slides: [6, 13],
      },
      {
        id: 'directional-coverage',
        title: 'Use a direction to place snow or moss',
        text: 'Compare the surface normal with a normalized direction to make a coverage mask. A larger power tightens the mask once it is in the 0–1 range. Keep the surface layer and the rule that blends it independently editable.',
        slides: [12, 15],
      },
      {
        id: 'plan-the-effect',
        title: 'Plan the signal before building the complete effect',
        text: 'For a burn boundary, turn progress and noise into one mask and preview it before connecting final colors or particle effects. Compare one change at a time with matching camera and lighting.',
        slides: [17, 18],
      },
    ],
    related: [{ week: 8, label: 'Trace UVs, masks, and blends', target: 'mask-and-lerp' }, { week: 10, label: 'Measure runtime costs', target: 'controlled-optimization' }],
  },
  10: {
    takeaways: [
      {
        id: 'frame-budget',
        title: 'Translate the target FPS into milliseconds',
        text: 'Frame budget = 1,000 ÷ target FPS. At 60 FPS the budget is about 16.67 ms, so a 21 ms frame needs to recover about 4.33 ms. CPU and GPU work can overlap, so inspect the timing tracks before adding costs together.',
        slides: [9, 10],
      },
      {
        id: 'profiling-tools',
        title: 'Start with stat unit, then follow the limiting work',
        text: 'Compare Frame with the Game, Draw, and GPU timings. Use stat gpu to find groups of rendering passes to investigate. Use Unreal Insights when the order of work, waits, or a particular hitch matters.',
        slides: [11, 12, 13],
      },
      {
        id: 'baseline-and-tail',
        title: 'Capture a baseline and compare the slow tail',
        text: 'Record the build, machine, graphics API, camera, resolution, quality settings, and warm-up. Compare median frame time and p95 over the same capture window. Check an individual slow frame for clues about streaming, compilation, or other bursts.',
        slides: [21, 25, 27],
      },
      {
        id: 'controlled-optimization',
        title: 'Test one reversible change',
        text: 'In the furnished lounge, capture the starting scene from the same views, then change one suspect cost such as overlapping translucent effects. Retest frame timing and inspect whether the furniture, warm lighting, and glass still read as intended.',
        slides: [80, 134],
      },
    ],
    related: [{ week: 8, label: 'Find the inputs behind a shader', target: 'shader-data-path' }, { week: 11, label: 'Profile generated content in a packaged build', target: 'keep-generated-result' }],
  },
  11: {
    takeaways: [
      {
        id: 'pcg-points',
        title: 'Inspect points before spawning meshes',
        text: 'A procedural content generation (PCG) graph can sample splines or surfaces to make points. A point carries a transform and can carry density, bounds, seed, and metadata. Inspect the points at the node where their placement first changes.',
        slides: [9, 12, 17],
      },
      {
        id: 'requirements-and-preferences',
        title: 'Separate hard exclusions from artistic preferences',
        text: 'Keeping a path clear is a requirement. Grouping plants into patches is a preference a noise field can guide. Expose each decision as an artist control so different areas can reuse the same graph.',
        slides: [13, 14, 27],
      },
      {
        id: 'spline-difference',
        title: 'Worked example with a spline exclusion',
        text: 'The Difference node removes points inside a closed spline. With the node bypassed, the demo keeps 12 placements. With it enabled, 6 remain. Check the mesh bounds too, since a rock can overlap the path even with its center outside.',
        slides: [22, 23],
      },
      {
        id: 'keep-generated-result',
        title: 'Decide when to keep a generated result',
        text: 'After reviewing a fixed result, Clear PCG Link can move the generated resources to an independent actor. Save it and profile the packaged build to check the cost of what will actually ship.',
        slides: [36],
      },
    ],
    related: [{ week: 10, label: 'Measure whether the result meets its budget', target: 'frame-budget' }, { week: 12, label: 'Document and hand off the generator', target: 'handoff-test' }],
  },
  12: {
    takeaways: [
      {
        id: 'reproducible-environment',
        title: 'Make the environment reproducible',
        text: 'Record required DCC, plug-in, and Python versions. A resolved environment or lockfile lets the next person install the same dependencies. Version control records file changes, and production tracking records who owns a task and what state it’s in.',
      },
      {
        id: 'portable-tool-core',
        title: 'Keep the core portable',
        text: 'Put rules and calculations in a core that can run without Maya, Unreal, or Qt. Use a small adapter for host calls. In a Qt model-view tool, keep the records in the model so closing or replacing a widget won’t discard the underlying data.',
      },
      {
        id: 'handoff-test',
        title: 'Give the next maintainer a quick handoff test',
        text: 'Use configuration for project paths, report errors with a useful next step, and test the core outside the DCC. Give a second person the README and a small input, then see whether they can install the tool and reproduce the expected output.',
      },
    ],
    related: [{ week: 3, label: 'Review the reusable validation core', target: 'automation-workflow' }, { week: 7, label: 'Run a peer test on the artist workflow', target: 'artist-tool-review' }],
  },
};
