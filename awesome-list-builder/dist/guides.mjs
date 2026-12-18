// Editorial copy and supporting material belong to an exact project destination.
// A matching label alone is insufficient to attach evidence to another project.
const guides = new Map([
  ['docs.ros.org/en/rolling','github.com/ros2/ros2_documentation/blob/6c95872402aefa0ae767831e68b03684cd0f166e/source/ROS-Framework/interfaces/topics/Understanding-ROS2-Topics/Understanding-ROS2-Topics.rst'],
  ['moveit.ai','moveit.picknik.ai/main/doc/examples/motion_planning_api/motion_planning_api_tutorial.html'],
  ['gazebosim.org','gazebosim.org/docs/harmonic/sensors/'],
  ['opencv.org','docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html'],
  ['yarp.it','www.yarp.it/latest/what_is_yarp.html'],
  ['cyberbotics.com/overview','cyberbotics.com/doc/guide/tutorial-1-your-first-simulation-in-webots'],
  ['mujoco.org','mujoco.readthedocs.io/en/stable/overview.html'],
  ['github.com/universalrobots/universal_robots_ros2_driver','docs.universal-robots.com/Universal_Robots_ROS2_Documentation/rolling/doc/ur_robot_driver/ur_robot_driver/doc/installation/robot_setup.html'],
  ['github.com/frankarobotics/franka_ros2','frankarobotics.github.io/docs/doc/franka_ros2_jazzy/franka_bringup/doc/index.html'],
  ['kdenlive.org','docs.kdenlive.org/en/getting_started/quickstart.html'],
  ['shotcut.org','www.shotcut.org/tutorials/'],
  ['ffmpeg.org','ffmpeg.org/ffmpeg.html'],
  ['blender.org','github.com/blender/blender#readme'],
  ['gstreamer.freedesktop.org','gstreamer.freedesktop.org/documentation/tutorials/basic/hello-world.html'],
  ['github.com/transitive-bullshit/ffmpeg-concat','github.com/transitive-bullshit/ffmpeg-concat#usage'],
  ['duckdb.org','duckdb.org/docs/stable/data/overview'],
  ['airflow.apache.org','airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html'],
  ['spark.apache.org','spark.apache.org/docs/latest/quick-start.html'],
  ['postgresql.org','www.postgresql.org/docs/current/tutorial.html'],
  ['github.com/clickhouse/clickhouse','clickhouse.com/docs/getting-started/quick-start'],
  ['github.com/prefecthq/prefect','docs.prefect.io/v3/how-to-guides/workflows/retries']
])
const picks = new Map([
  ['cyberbotics.com/overview',['Run a controller against a simulated robot and inspect its sensor readings.']],
  ['mujoco.org',['Model contact forces and joint motion before testing a mechanism.']],
  ['github.com/universalrobots/universal_robots_ros2_driver',['Connect a UR robot to ROS 2. Check network settings and controller setup before bringing up the driver.']],
  ['github.com/frankarobotics/franka_ros2',['Bring up a Franka arm in ROS 2 and inspect its joint states in RViz.']],
  ['manh.com',['Trace how a warehouse management system coordinates receiving, picking and replenishment.','www.manh.com/solutions/supply-chain-management-software/warehouse-management']],
  ['sap.com/products/scm/extended-warehouse-management.html',['Group warehouse requests into waves to plan which orders to pick together.','help.sap.com/docs/SAP_EXTENDED_WAREHOUSE_MANAGEMENT/3d97bec9bf1649099384bb8167df3cf2/d8cbcb53ad377114e10000000a174cb4.html']],
  ['autostoresystem.com',['Follow a bin from a storage grid to a picking station to size up a goods-to-person layout.','www.autostoresystem.com/system']],
  ['locusrobotics.com',['Compare the footprint and carrying capacity of a mobile robot with your picking aisles and loads.','locusrobotics.com/platform/locus-origin/']],
  ['zebra.com',['Track tagged inventory through a doorway using a fixed RFID portal.','www.zebra.com/us/en/products/rfid/integrated-rfid-portals/integrated-rfid-portals-series.html']],
  ['automation.honeywell.com',['Compare handheld barcode scanners for picking and packing stations.','automation.honeywell.com/us/en/products/productivity-solutions/barcode-scanners/general-purpose-handheld']],
  ['lingq.com',['Read and listen to German stories together. Save unfamiliar words for another pass through the same story.','www.lingq.com/en/learn-german-online/']],
  ['lingvist.com',['Practice German vocabulary in context. Use the example sentences to see how a familiar word changes with its neighbors.','lingvist.com/course/learn-german-online/']],
  ['schubert-verlag.de/aufgaben',['Work through short exercises by level. Start with the A1 set to practice everyday questions and verb forms.','www.schubert-verlag.de/aufgaben/uebungen_a1/a1_uebungen_index.htm']],
  ['deutschakademie.de/online-deutschkurs',['Choose a grammar topic and drill the forms you keep missing, from articles to verb endings.','www.deutschakademie.de/online-german-course/']],
  ['languagetool.org',['Check a paragraph for German spelling, punctuation and agreement, then revisit the sentences that triggered corrections.','languagetool.org/spellchecking-german']],
  ['deepl.com/write',['Compare German phrasing and tone by rewriting one sentence several ways.','www.deepl.com/en/features/write']],
  ['github.com/liuliu/ccv',['Explore computer vision in C with a compact library of image processing and detection routines.','libccv.org/']],
  ['github.com/ultralytics/ultralytics',['Try object detection and instance segmentation on the same images with the YOLOv8 models.','docs.ultralytics.com/models/yolov8/']],
  ['github.com/rl-tools/rl-tools',['Use C++ to train and run reinforcement learning policies when memory and compute are constrained.','docs.rl.tools/']],
  ['github.com/dlr-rm/stable-baselines3',['Train a baseline policy in Python and compare reinforcement learning algorithms using the same environment.','stable-baselines3.readthedocs.io/en/master/guide/quickstart.html']],
  ['github.com/camdavidsonpilon/lifelines',['Plot survival curves from time-to-event data and see how censored observations affect the estimate.','lifelines.readthedocs.io/en/latest/Quickstart.html']],
  ['github.com/sebp/scikit-survival',['Fit survival models in a scikit-learn pipeline and compare predictions for new observations.','scikit-survival.readthedocs.io/en/stable/user_guide/00-introduction.html']]
])
const evidenceTypes=new Map([
  ['gazebosim.org','simulation'],['cyberbotics.com/overview','simulation'],['mujoco.org','simulation'],
  ['github.com/universalrobots/universal_robots_ros2_driver','hardware'],
  ['github.com/frankarobotics/franka_ros2','hardware']
])
export function editorial(key){
  const pick=picks.get(key)
  const destination=pick?.[1]||guides.get(key)
  return {description:pick?.[0]||'',evidence:destination?'https://'+destination:'',kind:evidenceTypes.get(key)}
}
