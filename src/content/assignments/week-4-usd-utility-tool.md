---
title: "Week 4 Assignment - USD Utility Tool"
group: "assignments"
summary: "Assignment instructions from Fall 2026 Canvas."
published: true
week: 4
dueDate: "2026-10-07"
dueTime: "23:59"
timeZone: "America/New_York"
points: 5
canvasUrl: "https://canvas.duke.edu/courses/87130/assignments/408122"
---

<h2>Purpose</h2>
<p><span>USD scenes are assembled from many references, payloads, and layers, and working with them in Maya can be slow and confusing for artists. Build a QT(PySide) tool in Maya that helps artists work with USD more easily, so they can focus on their art instead of the pipeline.</span></p>
<hr/>
<h2><span>Starter Kit</span></h2>
<p><span>You can use the starter kit to get started quickly.</span></p>
<p><span><strong><a href="https://canvas.duke.edu/courses/87130/files/5493618?wrap=1">usd_loader_starter.py</a></strong> loads a USD file into Maya and returns its stage.</span></p>
<p><span><strong><a href="https://canvas.duke.edu/courses/87130/files/5493684?wrap=1">ufe_cheatsheet.py</a></strong> shows how to get from a Maya selection to a USD prim and its stage.</span></p>
<hr/>
<h2><span>About UFE</span></h2>
<p><span>For this assignment you may need to use UFE. UFE is the layer Maya uses to work with scene objects that are not Maya nodes, such as USD prims. When an artist selects a USD prim in the Outliner or viewport, cmds.ls(selection=True) does not return it, but UFE does. Use UFE to find out which prims the artist selected, then use mayaUsd.ufe to get the matching USD prim and stage, and work with them through the USD Python API (pxr). ufe_cheatsheet.py shows these steps.</span></p>
<hr/>
<h2><span>Test Scene</span></h2>
<p>You can use Pixar's Kitchen Set as your test scene: <a href="https://openusd.org/release/dl_kitchen_set.html">https://openusd.org/release/dl_kitchen_set.html</a><br/>It is built from references and payloads, so it works well for trying out your tool.<br/>If you are interested, there are other scenes you can try:<br/>Animal Logic ALab: <a href="https://dpel.aswf.io/alab/">https://dpel.aswf.io/alab/</a><br/>NVIDIA Omniverse sample content: <a href="https://docs.omniverse.nvidia.com/usd/latest/usd_content_samples/sample_content.html">https://docs.omniverse.nvidia.com/usd/latest/usd_content_samples/sample_content.html</a></p>
<hr/>
<h2>References</h2>
<p>Here are some references that are helpful for understanding USD in Maya:</p>
<p><span>Intro to USD Workflow: <a href="https://youtube.com/playlist?list=PL8hZ6hQCGHMXRYjvQfv7wfcm5DoDnSNnL&amp;si=qAlZaKv892JjDH-Y">https://youtube.com/playlist?list=PL8hZ6hQCGHMXRYjvQfv7wfcm5DoDnSNnL&amp;si=qAlZaKv892JjDH-Y</a></span></p>
<p>USD for Maya: <a href="https://help.autodesk.com/view/MAYAUL/2027/ENU/?guid=GUID-9E9D45F2-4DA9-497B-8D69-1573ED6B2BA8">https://help.autodesk.com/view/MAYAUL/2027/ENU/?guid=GUID-9E9D45F2-4DA9-497B-8D69-1573ED6B2BA8</a></p>
<p>USD Tutorials - Inspecting and Authoring Properties: <a href="https://openusd.org/release/tut_inspect_and_author_props.html">https://openusd.org/release/tut_inspect_and_author_props.html</a></p>
<hr/>
<h2>Requirements</h2>
<ul>
<li>
<div>
<div><strong>Provide at least two buttons that perform USD operations, such as:</strong></div>
<div><strong>Unload the selected USD prims.</strong></div>
<div><strong>Select USD prims by name/material name/other attributes.</strong></div>
<div><strong>Convert the selected USD prims to Maya geometry.</strong></div>
<div><span><strong>Select all invisible USD prims</strong>.</span></div>
</div>
</li>
<li><span>Define the problem and intended user.</span></li>
<li><span>Let the artist choose a USD file and load it from the interface.</span></li>
</ul>
<hr/>
<h2>Submission</h2>
<ol>
<li>The Python source files and any supporting rule or configuration files.</li>
<li>
<div><span>A short README explaining the problem, how to run the tool in Maya. Include the download link of the USD scene you tested with, or note that you created it yourself.</span></div>
</li>
<li><span>Do not submit the USD scene files.</span></li>
</ol>
<p>You may use the Canvas text box for the upload the implementation as supporting files.</p>
