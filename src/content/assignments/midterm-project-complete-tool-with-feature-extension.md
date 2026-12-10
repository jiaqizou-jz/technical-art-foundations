---
title: "Midterm Project: Complete Tool with Feature Extension"
group: "midterm"
summary: "Assignment instructions from Fall 2026 Canvas."
published: true
phase: "midterm"
dueDate: "2026-10-21"
dueTime: "23:59"
timeZone: "America/New_York"
points: 100
canvasUrl: "https://canvas.duke.edu/courses/87130/assignments/402054"
---

<div>
<h2><strong>  Midterm Project: Build a Python Tool for an Engine or DCC</strong></h2>
<p>Create a <strong>useful Python tool</strong> that addresses a specific user’s workflow or production problem in a <strong>game engine or digital content creation (DCC) application</strong> (Maya, Blender, or Unreal Engine are preferred). Your goal is a focused workflow that someone else can launch, use, and evaluate.</p>
<p>Keep your proposal, check-in, and final submission consistent with the project as you are developing it, and explain any changes in direction or scope as you progress. You may create a brand new tool, or build on your <strong>Week 3 Assignment – Build a Small Python Tool</strong>, provided the midterm substantially extends its functionality or workflow. If you build on your Week 3 submission, clearly identify what you added or improved (cosmetic changes or minor fixes alone are not sufficient). Either approach must meet all midterm requirements below.</p>
<h3><strong> Core Requirements</strong></h3>
<ol>
<li><strong>A Python tool.</strong><br/>Write organized, readable Python code that implements your tool’s behavior.</li>
<li><strong>A PySide user interface.</strong><br/>Provide understandable controls for inputs, actions, and results. Connect the interface to working functionality in your chosen software.</li>
<li><strong>Engine or DCC software functionality.</strong><br/>Use Python functionality, an API, or a plugin to act on scene, asset, or project data in your chosen application. A plugin is an option, not an additional requirement.</li>
<li><strong>One advanced feature.</strong><br/>Implement a substantive feature that supports the tool’s purpose. Demonstrate its result and explain how it works and why you chose it.</li>
</ol>
<h3><strong> Choose a Manageable Scope</strong></h3>
<p>These are <strong>suggested directions, not a checklist</strong>. Choose one or define another direction with a similarly clear, achievable result. Identify the advanced feature within your chosen workflow.</p>
<div class="canvas-table-scroll"><table><caption>Example project directions and focused outcomes:</caption>
<thead>
<tr>
<th scope="col">Direction</th>
<th scope="col">Manageable Outcome</th>
</tr>
</thead>
<tbody>
<tr>
<th scope="row">USD tool</th>
<td>Display a prim list and one editable field in PySide, then save an override visible in your chosen software.</td>
</tr>
<tr>
<th scope="row">Project manager</th>
<td>Display an asset list and provide an action that saves a new scene version and reports its status.</td>
</tr>
<tr>
<th scope="row">Procedural tool</th>
<td>Use count, spacing, and seed controls to create repeatable object placement.</td>
</tr>
<tr>
<th scope="row">Technical animation</th>
<td>Create one jiggle element with damping and stiffness controls.</td>
</tr>
<tr>
<th scope="row">Blend-shape library</th>
<td>Store, load, and preview a compatible blend-shape target.</td>
</tr>
<tr>
<th scope="row">Pose or animation tool</th>
<td>Save control values and restore or blend a pose.</td>
</tr>
<tr>
<th scope="row">Auto-rigging</th>
<td>Build one arm with consistent axes and hierarchy.</td>
</tr>
</tbody>
</table></div>
<p>For an applied-math project, <strong>name the math you use and explain an edge case your tool handles</strong>. The course lab projects are useful references. Existing tools like Studio Library, SHAPES, mGear, and Prism may also inform workflow ideas.</p>
<div>
<div class="canvas-table-scroll"><table>
<tbody>
<tr>
<td></td>
<td>
<p><strong>Finish the core workflow first.</strong></p>
<p>Debugging views, saveable presets, automatic recovery from invalid inputs, and local-space/world-space comparisons are optional unless essential to your chosen workflow. They do not replace the core requirements or earn separate bonus points.</p>
</td>
</tr>
</tbody>
</table></div>
</div>
<h3><strong> What to Submit</strong></h3>
<p><strong>It is preferred you submit your project through P4V (Perforce)</strong> for easy syncing and testing. Submit your files to the depot, then provide the <strong>depot path and submitted changelist number in Canvas</strong>. Alternatively, upload <strong>one ZIP</strong> containing your project to Canvas.</p>
<p>Include the following with either submission method:</p>
<ol>
<li><strong>Source code and sample data.</strong><br/>Include the Python files and any UI, plugin, or supporting files needed to run the tool, plus a small test scene or reproducible sample. If the tool generates its own inputs, provide the steps or script to create them.</li>
<li><strong>README.</strong><br/>State the tool’s purpose and intended user, chosen software and tested version, dependencies, installation and launch steps, and basic usage. Credit reused code, assets, tutorials, libraries, and course examples, and identify your contribution. If extending your Week 3 tool, summarize what is new.</li>
<li><strong>Short demonstration video.</strong><br/>Show the complete workflow: launch the tool, supply inputs, use the interface, and show the result in your chosen software. Demonstrate the advanced feature with narration or readable captions. Include the video file or a link the instructor can access.</li>
<li><strong>Brief project report as a PDF.</strong><br/>Explain your design decisions and the technical approach behind your advanced feature. Document <strong>one normal-use test and at least one relevant boundary or invalid-input test</strong>, including expected and actual results. Describe known limitations and what happens with unsupported inputs. Reflect briefly on changes in direction or scope, what you learned, and what you would improve next.</li>
</ol>
<p><strong>Before submitting:</strong> Test from a fresh sync or an extracted copy of your ZIP using your own README. Confirm that all required files are included, the sample works, and any video links are accessible.</p>
<hr/>
<h3 id="grading"><strong>Grading Rubric</strong></h3>
<p>A focused, working solution matters more than a large feature list or decorative interface. New and extended tools are evaluated using the same criteria.</p>
<div class="canvas-table-scroll"><table><caption>Criteria and points for full credit</caption>
<thead>
<tr>
<th scope="col">Criterion</th>
<th scope="col">Full Credit</th>
<th scope="col">Points</th>
</tr>
</thead>
<tbody>
<tr>
<th scope="row">Problem &amp; Scope</th>
<td>Addresses a clear user need with a focused, achievable workflow.</td>
<td><strong>10</strong></td>
</tr>
<tr>
<th scope="row">Python &amp; Engine/DCC Functionality</th>
<td>Produces the intended result in the chosen application using organized, readable Python code.</td>
<td><strong>25</strong></td>
</tr>
<tr>
<th scope="row">PySide Interface</th>
<td>Provides clear inputs, actions, and results connected to working software functionality.</td>
<td><strong>20</strong></td>
</tr>
<tr>
<th scope="row">Advanced Feature</th>
<td>Implements a substantive feature that serves the tool’s purpose; demonstrates its result and explains the technical approach.</td>
<td><strong>25</strong></td>
</tr>
<tr>
<th scope="row">Testing &amp; Limitations</th>
<td>Documents normal-use and boundary or invalid-input tests with expected and actual results; explains known limitations.</td>
<td><strong>10</strong></td>
</tr>
<tr>
<th scope="row">Delivery &amp; Communication</th>
<td>Provides runnable source, reproducible sample data, a clear README, demonstration video, project report, and appropriate credits.</td>
<td><strong>10</strong></td>
</tr>
<tr>
<th colspan="2" scope="row">Total</th>
<td><strong>100</strong></td>
</tr>
</tbody>
</table></div>
</div>
