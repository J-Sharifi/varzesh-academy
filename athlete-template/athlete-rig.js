/**
 * athlete-rig.js — Standardized Stylized Athlete Rig (~1.42m Elementary Student)
 * Compatible with Three.js r147.0 UMD (works over file:/// and http:// without bundlers).
 *
 * Exposes global `createAthleteCharacter(THREE, options)` (and CommonJS export when available).
 */
(function (rootScope) {
  'use strict';

  var DEFAULT_COLORS = {
    jerseyColor: '#1D6FE8',
    jerseySideColor: '#144088',
    jerseyStripeColor: '#FFFFFF',
    jerseyAccentColor: '#FF7A1A',
    shortsColor: '#1B2D4E',
    shortsStripeColor: '#FF7A1A',
    sockColor: '#F1F5F9',
    sockStripeColor1: '#1D6FE8',
    sockStripeColor2: '#FF7A1A',
    shoeColor: '#1D6FE8',
    shoeMidsoleColor: '#FFFFFF',
    shoeTreadColor: '#1E293B',
    shoeAccentColor: '#FF7A1A',
    skinColor: '#E6AE86',
    hairColor: '#2B1F19',
    irisColor: '#1E130D'
  };

  // Shared GPU geometries cached once per Three.js instance for multi-athlete efficiency
  var sharedCache = {
    pelvisGeo: null,
    torsoGeo: null,
    calfGeo: null,
    sneakerGeos: null,
    contactShadowTex: null
  };

  function getPelvisGeo(THREE) {
    if (sharedCache.pelvisGeo) return sharedCache.pelvisGeo;
    var pelvisProfile = [
      new THREE.Vector2(0.001, -0.055),
      new THREE.Vector2(0.118, -0.055),
      new THREE.Vector2(0.128, -0.015),
      new THREE.Vector2(0.122,  0.045),
      new THREE.Vector2(0.116,  0.072),
      new THREE.Vector2(0.001,  0.072)
    ];
    var geo = new THREE.LatheGeometry(pelvisProfile, 24, -Math.PI, Math.PI * 2);
    geo.scale(1.0, 1.0, 0.72);
    sharedCache.pelvisGeo = geo;
    return geo;
  }

  function getTorsoGeo(THREE) {
    if (sharedCache.torsoGeo) return sharedCache.torsoGeo;
    var torsoProfile = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.120, 0.000),
      new THREE.Vector2(0.122, 0.080),
      new THREE.Vector2(0.146, 0.180),
      new THREE.Vector2(0.159, 0.258),
      new THREE.Vector2(0.161, 0.308),
      new THREE.Vector2(0.131, 0.346),
      new THREE.Vector2(0.064, 0.370),
      new THREE.Vector2(0.042, 0.370)
    ];
    var geo = new THREE.LatheGeometry(torsoProfile, 28, -Math.PI, Math.PI * 2);
    geo.scale(1.0, 1.0, 0.69);
    sharedCache.torsoGeo = geo;
    return geo;
  }

  function getCalfGeo(THREE) {
    if (sharedCache.calfGeo) return sharedCache.calfGeo;
    var calfProfile = [
      new THREE.Vector2(0.029, -0.195),
      new THREE.Vector2(0.035, -0.130),
      new THREE.Vector2(0.041, -0.075),
      new THREE.Vector2(0.038,  0.000)
    ];
    sharedCache.calfGeo = new THREE.LatheGeometry(calfProfile, 16);
    return sharedCache.calfGeo;
  }

  function getSneakerGeos(THREE) {
    if (sharedCache.sneakerGeos) return sharedCache.sneakerGeos;

    function makeFootShape(wScale, heelZ, toeZ) {
      var s = new THREE.Shape();
      var hW = 0.032 * wScale;
      var aW = 0.028 * wScale;
      var fW = 0.042 * wScale;
      var mZ = (heelZ + toeZ) * 0.28;
      var fZ = heelZ + (toeZ - heelZ) * 0.68;
      s.moveTo(0, heelZ);
      s.bezierCurveTo(hW * 0.9, heelZ, hW, heelZ + 0.022, aW, mZ);
      s.bezierCurveTo(aW * 0.96, mZ + 0.024, fW * 1.04, fZ - 0.018, fW, fZ);
      s.bezierCurveTo(fW * 0.96, toeZ - 0.012, fW * 0.44, toeZ, 0, toeZ);
      s.bezierCurveTo(-fW * 0.44, toeZ, -fW * 0.96, toeZ - 0.012, -fW, fZ);
      s.bezierCurveTo(-fW * 1.04, fZ - 0.018, -aW * 0.96, mZ + 0.024, -aW, mZ);
      s.bezierCurveTo(-hW, heelZ + 0.022, -hW * 0.9, heelZ, 0, heelZ);
      return s;
    }

    function prepExtrude(shape, depth, bThick, bSize, bSegs, sculptFn) {
      var geo = new THREE.ExtrudeGeometry(shape, {
        depth: depth,
        bevelEnabled: true,
        bevelThickness: bThick,
        bevelSize: bSize,
        bevelSegments: bSegs,
        curveSegments: 14
      });
      geo.rotateX(Math.PI / 2);
      geo.computeBoundingBox();
      geo.translate(0, -geo.boundingBox.min.y, 0);
      if (sculptFn) sculptFn(geo);
      geo.computeVertexNormals();
      return geo;
    }

    var tread = prepExtrude(makeFootShape(1.02, -0.048, 0.135), 0.004, 0.0022, 0.0022, 3, function (geo) {
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var y = pos.getY(i);
        var z = pos.getZ(i);
        var archLift = (z > -0.005 && z < 0.055) ? Math.sin(((z + 0.005) / 0.06) * Math.PI) * 0.0028 : 0;
        var rocker = (z > 0.095) ? Math.pow((z - 0.095) / 0.04, 1.6) * 0.0045 : 0;
        pos.setY(i, y + archLift + rocker);
      }
    });

    var midsole = prepExtrude(makeFootShape(1.00, -0.047, 0.134), 0.012, 0.0045, 0.0032, 4, function (geo) {
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var y = pos.getY(i);
        var z = pos.getZ(i);
        var heelTaper = THREE.MathUtils.lerp(1.16, 0.80, THREE.MathUtils.clamp((z + 0.047) / 0.18, 0, 1));
        if (y > 0.008) y = 0.008 + (y - 0.008) * heelTaper;
        var archLift = (z > -0.005 && z < 0.055) ? Math.sin(((z + 0.005) / 0.06) * Math.PI) * 0.0024 : 0;
        var rocker = (z > 0.095) ? Math.pow((z - 0.095) / 0.04, 1.6) * 0.0050 : 0;
        pos.setY(i, y + archLift + rocker);
      }
    });

    var upper = prepExtrude(makeFootShape(0.86, -0.043, 0.128), 0.018, 0.013, 0.0065, 5, function (geo) {
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var y = pos.getY(i);
        var z = pos.getZ(i);
        var slope = THREE.MathUtils.lerp(1.12, 0.44, THREE.MathUtils.smoothstep(z, -0.015, 0.122));
        if (y > 0.008) y = 0.008 + (y - 0.008) * slope;
        var rocker = (z > 0.095) ? Math.pow((z - 0.095) / 0.04, 1.6) * 0.0045 : 0;
        pos.setY(i, y + rocker);
      }
    });

    var collar = new THREE.TorusGeometry(0.031, 0.010, 10, 22);
    var heelArc = new THREE.CylinderGeometry(0.034, 0.038, 0.030, 16, 1, true, Math.PI * 0.62, Math.PI * 0.76);
    var heelLoop = new THREE.TorusGeometry(0.008, 0.0028, 8, 12);
    var tongue = new THREE.SphereGeometry(0.025, 12, 10);
    var lace = new THREE.CylinderGeometry(0.0032, 0.0032, 0.036, 8);
    lace.rotateZ(Math.PI / 2);

    sharedCache.sneakerGeos = {
      tread: tread,
      midsole: midsole,
      upper: upper,
      collar: collar,
      heelArc: heelArc,
      heelLoop: heelLoop,
      tongue: tongue,
      lace: lace
    };
    return sharedCache.sneakerGeos;
  }

  function getContactShadowTex(THREE) {
    if (sharedCache.contactShadowTex) return sharedCache.contactShadowTex;
    var sc = document.createElement('canvas');
    sc.width = 64;
    sc.height = 64;
    var ctx = sc.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
    g.addColorStop(0.55, 'rgba(15, 23, 42, 0.30)');
    g.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    sharedCache.contactShadowTex = new THREE.CanvasTexture(sc);
    return sharedCache.contactShadowTex;
  }

  function buildJerseyTexture(THREE, cfg) {
    var jc = document.createElement('canvas');
    jc.width = 256;
    jc.height = 256;
    var ctx = jc.getContext('2d');

    ctx.fillStyle = cfg.jerseyColor;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle knit weave texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    for (var y = 0; y < 256; y += 4) {
      ctx.fillRect(0, y, 256, 1.5);
    }

    // Athletic side panels (aligned with Lathe phiStart = -PI)
    ctx.fillStyle = cfg.jerseySideColor;
    ctx.fillRect(52, 0, 24, 256);
    ctx.fillRect(180, 0, 24, 256);

    // Chest stripes wrapping cleanly around torso
    ctx.fillStyle = cfg.jerseyStripeColor;
    ctx.fillRect(0, 88, 256, 22);
    ctx.fillStyle = cfg.jerseyAccentColor;
    ctx.fillRect(0, 112, 256, 9);

    // Collar trim edge
    ctx.fillStyle = cfg.jerseyStripeColor;
    ctx.fillRect(0, 0, 256, 10);

    var tex = new THREE.CanvasTexture(jc);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /**
   * Creates a complete articulated ~1.42m student athlete character.
   *
   * @param {Object} THREE - Three.js global namespace (r147+ compatible)
   * @param {Object} [options] - Optional colors, joint visibility, and scene hook
   * @returns {Object} Character controller: { root, joints, sockets, contactShadows, ... }
   */
  function createAthleteCharacter(THREE, options) {
    if (!THREE) {
      throw new Error('createAthleteCharacter requires a valid THREE instance.');
    }
    var opts = options || {};
    var cfg = {};
    var keys = Object.keys(DEFAULT_COLORS);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      cfg[key] = opts[key] !== undefined ? opts[key] : DEFAULT_COLORS[key];
    }

    var castShadow = opts.castShadow !== undefined ? Boolean(opts.castShadow) : true;
    var showJoints = Boolean(opts.showJoints);
    var contactShadowsEnabled = opts.enableContactShadows !== undefined ? Boolean(opts.enableContactShadows) : true;

    // Materials (per-character so multiple players can wear distinct kits)
    var jerseyTex = buildJerseyTexture(THREE, cfg);
    var skinMat = new THREE.MeshStandardMaterial({ color: cfg.skinColor, roughness: 0.60 });
    var hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.80 });
    var jerseyMat = new THREE.MeshStandardMaterial({ map: jerseyTex, roughness: 0.56 });
    var jerseySolidMat = new THREE.MeshStandardMaterial({ color: cfg.jerseyColor, roughness: 0.56 });
    var shortsMat = new THREE.MeshStandardMaterial({ color: cfg.shortsColor, roughness: 0.72 });
    var shortsStripeMat = new THREE.MeshStandardMaterial({ color: cfg.shortsStripeColor, roughness: 0.48 });
    var trimWhiteMat = new THREE.MeshStandardMaterial({ color: cfg.shoeMidsoleColor, roughness: 0.52 });
    var sockMat = new THREE.MeshStandardMaterial({ color: cfg.sockColor, roughness: 0.66 });
    var sockStripeMat1 = new THREE.MeshStandardMaterial({ color: cfg.sockStripeColor1, roughness: 0.54 });
    var sockStripeMat2 = new THREE.MeshStandardMaterial({ color: cfg.sockStripeColor2, roughness: 0.50 });
    var shoeUpperMat = new THREE.MeshStandardMaterial({ color: cfg.shoeColor, roughness: 0.50 });
    var shoeMidsoleMat = new THREE.MeshStandardMaterial({ color: cfg.shoeMidsoleColor, roughness: 0.64 });
    var shoeTreadMat = new THREE.MeshStandardMaterial({ color: cfg.shoeTreadColor, roughness: 0.85 });
    var shoeAccentMat = new THREE.MeshStandardMaterial({ color: cfg.shoeAccentColor, roughness: 0.48 });
    var scleraMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    var irisMat = new THREE.MeshBasicMaterial({ color: cfg.irisColor });
    var blushMat = new THREE.MeshBasicMaterial({ color: '#EF8C7A', transparent: true, opacity: 0.28 });
    var mouthMat = new THREE.MeshBasicMaterial({ color: '#8A3316' });

    var jointMarkerGroups = [];
    function addJointRing(parent, color, radius, rotX) {
      var ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.0055, 8, 24),
        new THREE.MeshBasicMaterial({ color: color })
      );
      ring.rotation.x = rotX !== undefined ? rotX : Math.PI / 2;
      ring.visible = showJoints;
      parent.add(ring);
      jointMarkerGroups.push(ring);
      return ring;
    }

    var characterRoot = new THREE.Group();
    characterRoot.name = 'athleteRoot';

    // Pelvis (Unified Lathe Shorts - zero extra waist belt ring)
    var pelvisGroup = new THREE.Group();
    pelvisGroup.name = 'pelvisJoint';
    pelvisGroup.position.set(0, 0.745, 0);
    characterRoot.add(pelvisGroup);
    addJointRing(pelvisGroup, '#16B364', 0.125, Math.PI / 2);

    var pelvisMesh = new THREE.Mesh(getPelvisGeo(THREE), shortsMat);
    pelvisMesh.castShadow = castShadow;
    pelvisGroup.add(pelvisMesh);

    // Waist / Torso (Unified Athletic Chest & Shoulders)
    var torsoGroup = new THREE.Group();
    torsoGroup.name = 'torsoJoint';
    torsoGroup.position.set(0, 0.052, 0);
    pelvisGroup.add(torsoGroup);
    addJointRing(torsoGroup, '#0EA5E9', 0.118, Math.PI / 2);

    var torsoMesh = new THREE.Mesh(getTorsoGeo(THREE), jerseyMat);
    torsoMesh.castShadow = castShadow;
    torsoGroup.add(torsoMesh);

    // Dedicated Neck Joint (rotates both neck mesh and head cleanly on X/Y/Z)
    var neckGroup = new THREE.Group();
    neckGroup.name = 'neckJoint';
    neckGroup.position.set(0, 0.365, 0);
    torsoGroup.add(neckGroup);
    addJointRing(neckGroup, '#38BDF8', 0.048, Math.PI / 2);

    var neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.08, 14), skinMat);
    neckMesh.position.set(0, 0.025, 0);
    neckMesh.castShadow = castShadow;
    neckGroup.add(neckMesh);

    // Stylized Head, Facial Features & Layered Wavy Boy Hair
    var headGroup = new THREE.Group();
    headGroup.name = 'headJoint';
    headGroup.position.set(0, 0.145, 0); // 0.365 + 0.145 = 0.510 over torsoGroup
    neckGroup.add(headGroup);

    var headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 20), skinMat);
    headMesh.scale.set(0.92, 1.08, 0.96);
    headMesh.castShadow = castShadow;
    headGroup.add(headMesh);

    [-1, 1].forEach(function (side) {
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), skinMat);
      ear.scale.set(0.52, 1.05, 0.78);
      ear.position.set(side * 0.102, -0.004, -0.006);
      headGroup.add(ear);
    });

    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), skinMat);
    nose.scale.set(0.95, 0.85, 1.15);
    nose.position.set(0, -0.010, 0.106);
    headGroup.add(nose);

    [-1, 1].forEach(function (side) {
      var blush = new THREE.Mesh(new THREE.CircleGeometry(0.016, 12), blushMat);
      blush.position.set(side * 0.055, -0.025, 0.092);
      blush.rotation.y = side * 0.45;
      headGroup.add(blush);
    });

    var eyeGroups = [];
    var eyeBrows = [];
    [-1, 1].forEach(function (side) {
      var eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.034, 0.002, 0.0955);

      var sclera = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 14, 12), scleraMat);
      sclera.scale.set(0.95, 1.05, 0.42);

      var iris = new THREE.Mesh(new THREE.SphereGeometry(0.0090, 12, 10), irisMat);
      iris.scale.set(1.0, 1.04, 0.44);
      iris.position.set(0, 0, 0.0033);

      var highlight = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 6, 6), scleraMat);
      highlight.position.set(0.0030, 0.0034, 0.0064);

      eyeGroup.add(sclera, iris, highlight);
      eyeGroups.push(eyeGroup);

      var brow = new THREE.Mesh(new THREE.TorusGeometry(0.0165, 0.0034, 6, 12, Math.PI * 0.65), hairMat);
      brow.rotation.z = Math.PI * 0.18 - side * 0.10;
      brow.position.set(side * 0.035, 0.023, 0.097);
      eyeBrows.push({ mesh: brow, side: side });

      headGroup.add(eyeGroup, brow);
    });

    var mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.022, 0.0044, 8, 14, Math.PI * 0.85),
      mouthMat
    );
    mouth.rotation.z = Math.PI * 1.07;
    mouth.position.set(0, -0.034, 0.099);
    headGroup.add(mouth);

    var currentExpression = 'neutral';
    function setExpression(mode) {
      currentExpression = mode || 'neutral';
      var isErr = (currentExpression === 'error' || currentExpression === 'effort');
      var isHappy = (currentExpression === 'happy');

      eyeBrows.forEach(function (item) {
        var mesh = item.mesh;
        var side = item.side;
        if (isErr) {
          mesh.position.y = 0.019;
          mesh.rotation.z = Math.PI * 0.18 + side * 0.20;
        } else if (isHappy) {
          mesh.position.y = 0.025;
          mesh.rotation.z = Math.PI * 0.18 - side * 0.14;
        } else {
          mesh.position.y = 0.023;
          mesh.rotation.z = Math.PI * 0.18 - side * 0.10;
        }
      });

      if (currentExpression === 'error') {
        mouth.rotation.z = Math.PI * 0.08;
        mouth.position.set(0, -0.041, 0.098);
        mouth.scale.set(0.75, 0.55, 1);
      } else if (currentExpression === 'effort') {
        mouth.rotation.z = Math.PI * 0.08;
        mouth.position.set(0, -0.039, 0.099);
        mouth.scale.set(0.68, 0.30, 1);
      } else if (isHappy) {
        mouth.rotation.z = Math.PI * 1.07;
        mouth.position.set(0, -0.033, 0.099);
        mouth.scale.set(1.06, 1.05, 1);
      } else {
        mouth.rotation.z = Math.PI * 1.07;
        mouth.position.set(0, -0.034, 0.099);
        mouth.scale.set(0.92, 0.92, 1);
      }
    }

    // Layered Hair
    var hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.1145, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCrown.scale.set(0.95, 1.09, 1.00);
    hairCrown.rotation.x = -0.38;
    hairCrown.position.set(0, 0.026, -0.010);
    hairCrown.castShadow = castShadow;
    headGroup.add(hairCrown);

    [
      { pos: [-0.014, 0.105,  0.044], rot: [ 0.22,  0.16, -0.28], sx: 1.95, sy: 0.65, sz: 1.15, r: 0.036 },
      { pos: [ 0.038, 0.098,  0.040], rot: [ 0.20, -0.24, -0.45], sx: 1.65, sy: 0.62, sz: 1.08, r: 0.033 },
      { pos: [ 0.006, 0.122, -0.002], rot: [-0.08,  0.06, -0.14], sx: 1.85, sy: 0.58, sz: 1.35, r: 0.038 },
      { pos: [-0.056, 0.082,  0.036], rot: [ 0.16,  0.42, -0.58], sx: 1.25, sy: 0.58, sz: 0.92, r: 0.029 },
      { pos: [-0.090, 0.032, -0.006], rot: [ 0.05,  0.00,  0.14], sx: 0.40, sy: 1.15, sz: 0.88, r: 0.026 },
      { pos: [ 0.090, 0.032, -0.006], rot: [ 0.05,  0.00, -0.14], sx: 0.40, sy: 1.15, sz: 0.88, r: 0.026 }
    ].forEach(function (lk) {
      var lockMesh = new THREE.Mesh(new THREE.SphereGeometry(lk.r, 14, 12), hairMat);
      lockMesh.scale.set(lk.sx, lk.sy, lk.sz);
      lockMesh.position.set(lk.pos[0], lk.pos[1], lk.pos[2]);
      lockMesh.rotation.set(lk.rot[0], lk.rot[1], lk.rot[2]);
      lockMesh.castShadow = castShadow;
      headGroup.add(lockMesh);
    });

    // Articulated Arms + Hand Attachment Sockets
    function createArm(side) {
      var shoulder = new THREE.Group();
      shoulder.name = side < 0 ? 'leftShoulderJoint' : 'rightShoulderJoint';
      shoulder.position.set(side * 0.162, 0.295, 0);
      torsoGroup.add(shoulder);
      addJointRing(shoulder, '#1D6FE8', 0.054, Math.PI / 2);

      var shoulderBlend = new THREE.Mesh(new THREE.SphereGeometry(0.049, 16, 12), jerseySolidMat);
      shoulderBlend.scale.set(1.0, 0.96, 0.88);
      shoulderBlend.castShadow = castShadow;
      shoulder.add(shoulderBlend);

      var sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.041, 0.105, 16), jerseySolidMat);
      sleeve.position.set(0, -0.052, 0);
      sleeve.castShadow = castShadow;
      shoulder.add(sleeve);

      var sleeveCuff = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.0045, 8, 16), trimWhiteMat);
      sleeveCuff.rotation.x = Math.PI / 2;
      sleeveCuff.position.set(0, -0.102, 0);
      shoulder.add(sleeveCuff);

      var upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.026, 0.16, 14), skinMat);
      upperArm.position.set(0, -0.14, 0);
      upperArm.castShadow = castShadow;
      shoulder.add(upperArm);

      var elbow = new THREE.Group();
      elbow.name = side < 0 ? 'leftElbowJoint' : 'rightElbowJoint';
      elbow.position.set(0, -0.22, 0);
      shoulder.add(elbow);
      addJointRing(elbow, '#1D6FE8', 0.036, Math.PI / 2);

      var elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12), skinMat);
      elbowCap.castShadow = castShadow;
      elbow.add(elbowCap);

      var forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.021, 0.21, 14), skinMat);
      forearm.position.set(0, -0.105, 0);
      forearm.castShadow = castShadow;
      elbow.add(forearm);

      var wrist = new THREE.Group();
      wrist.name = side < 0 ? 'leftWristJoint' : 'rightWristJoint';
      wrist.position.set(0, -0.21, 0);
      elbow.add(wrist);
      addJointRing(wrist, '#FF7A1A', 0.032, Math.PI / 2);

      var wristCap = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10), skinMat);
      wrist.add(wristCap);

      var palm = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), skinMat);
      palm.scale.set(0.95, 0.85, 1.15);
      palm.position.set(0, -0.006, 0.006);
      wrist.add(palm);

      var gripFingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.032, 6, 8), skinMat);
      gripFingers.rotation.z = Math.PI / 2;
      gripFingers.position.set(side * 0.012, -0.010, 0.015);
      wrist.add(gripFingers);

      // Clean ready-to-use sports prop attachment socket (racket, ball, handle, baton)
      var handSocket = new THREE.Group();
      handSocket.name = side < 0 ? 'leftHandSocket' : 'rightHandSocket';
      handSocket.position.set(side * 0.014, -0.012, 0.016);
      wrist.add(handSocket);

      return { shoulder: shoulder, elbow: elbow, wrist: wrist, handSocket: handSocket };
    }

    var armL = createArm(-1);
    var armR = createArm(1);

    // Articulated Legs + Organic Rounded Athletic Sneakers + Foot Sockets
    var calfGeo = getCalfGeo(THREE);
    var sneakerGeos = getSneakerGeos(THREE);

    function createLeg(side) {
      var hip = new THREE.Group();
      hip.name = side < 0 ? 'leftHipJoint' : 'rightHipJoint';
      hip.position.set(side * 0.086, -0.04, 0);
      pelvisGroup.add(hip);
      addJointRing(hip, '#16B364', 0.058, Math.PI / 2);

      var shortsBlend = new THREE.Mesh(new THREE.SphereGeometry(0.059, 14, 10), shortsMat);
      hip.add(shortsBlend);

      var shortsLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.052, 0.175, 16), shortsMat);
      shortsLeg.position.set(0, -0.085, 0);
      shortsLeg.castShadow = castShadow;
      hip.add(shortsLeg);

      var shortsStripe = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.16, 0.022), shortsStripeMat);
      shortsStripe.position.set(side * 0.054, -0.085, 0);
      hip.add(shortsStripe);

      var thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.21, 16), skinMat);
      thigh.position.set(0, -0.215, 0);
      thigh.castShadow = castShadow;
      hip.add(thigh);

      var knee = new THREE.Group();
      knee.name = side < 0 ? 'leftKneeJoint' : 'rightKneeJoint';
      knee.position.set(0, -0.32, 0);
      hip.add(knee);
      addJointRing(knee, '#16B364', 0.047, Math.PI / 2);

      var kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 12), skinMat);
      kneeCap.castShadow = castShadow;
      knee.add(kneeCap);

      var calfMesh = new THREE.Mesh(calfGeo, skinMat);
      calfMesh.castShadow = castShadow;
      knee.add(calfMesh);

      var sock = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.027, 0.14, 16), sockMat);
      sock.position.set(0, -0.245, 0);
      sock.castShadow = castShadow;
      knee.add(sock);

      var sockStripe1 = new THREE.Mesh(new THREE.TorusGeometry(0.0335, 0.0032, 6, 16), sockStripeMat1);
      sockStripe1.rotation.x = Math.PI / 2;
      sockStripe1.position.set(0, -0.188, 0);
      var sockStripe2 = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0032, 6, 16), sockStripeMat2);
      sockStripe2.rotation.x = Math.PI / 2;
      sockStripe2.position.set(0, -0.200, 0);
      knee.add(sockStripe1, sockStripe2);

      var ankle = new THREE.Group();
      ankle.name = side < 0 ? 'leftAnkleJoint' : 'rightAnkleJoint';
      ankle.position.set(0, -0.315, 0);
      knee.add(ankle);
      addJointRing(ankle, '#F5B700', 0.038, Math.PI / 2);

      var ankleCap = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 10), sockMat);
      ankle.add(ankleCap);

      var treadSole = new THREE.Mesh(sneakerGeos.tread, shoeTreadMat);
      treadSole.position.set(0, -0.070, 0);
      treadSole.castShadow = castShadow;

      var midSole = new THREE.Mesh(sneakerGeos.midsole, shoeMidsoleMat);
      midSole.position.set(0, -0.065, 0);
      midSole.castShadow = castShadow;

      var upperShoe = new THREE.Mesh(sneakerGeos.upper, shoeUpperMat);
      upperShoe.position.set(0, -0.047, 0);
      upperShoe.castShadow = castShadow;

      var collar = new THREE.Mesh(sneakerGeos.collar, trimWhiteMat);
      collar.rotation.x = Math.PI / 2 + 0.16;
      collar.scale.set(0.95, 1.15, 0.92);
      collar.position.set(0, -0.004, -0.005);

      var heelCounter = new THREE.Mesh(sneakerGeos.heelArc, shoeAccentMat);
      heelCounter.position.set(0, -0.028, -0.015);
      heelCounter.castShadow = castShadow;

      var heelTab = new THREE.Mesh(sneakerGeos.heelLoop, shoeAccentMat);
      heelTab.rotation.y = Math.PI / 2;
      heelTab.position.set(0, -0.004, -0.043);

      var tongue = new THREE.Mesh(sneakerGeos.tongue, trimWhiteMat);
      tongue.scale.set(0.88, 1.15, 0.35);
      tongue.position.set(0, 0.002, 0.035);
      tongue.rotation.x = -0.45;

      ankle.add(treadSole, midSole, upperShoe, collar, heelCounter, heelTab, tongue);
      for (var l = 0; l < 3; l++) {
        var lace = new THREE.Mesh(sneakerGeos.lace, trimWhiteMat);
        lace.position.set(0, -0.006 - l * 0.0055, 0.056 + l * 0.017);
        lace.rotation.x = 0.24;
        ankle.add(lace);
      }

      // Per-foot bottom/kick contact socket (instep / sole center)
      var footSocket = new THREE.Group();
      footSocket.name = side < 0 ? 'leftFootSocket' : 'rightFootSocket';
      footSocket.position.set(0, -0.070, 0.042);
      ankle.add(footSocket);

      return { hip: hip, knee: knee, ankle: ankle, footSocket: footSocket };
    }

    var legL = createLeg(-1);
    var legR = createLeg(1);

    // Foot Impact Point Socket (tracks midpoint/landing impact zone under shoes)
    var footImpactPoint = new THREE.Object3D();
    footImpactPoint.name = 'footImpactPoint';
    footImpactPoint.position.set(0, 0, 0.036);
    characterRoot.add(footImpactPoint);

    // Dynamic Soft Contact Shadows beneath shoes
    var shadowGroup = new THREE.Group();
    shadowGroup.name = 'athleteContactShadows';
    var shadowHostIsScene = Boolean(opts.scene);
    if (opts.scene) {
      opts.scene.add(shadowGroup);
    } else {
      characterRoot.add(shadowGroup);
    }

    var contactShadowTex = getContactShadowTex(THREE);
    function makeContactShadow() {
      var mat = new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.27), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.0022;
      mesh.visible = contactShadowsEnabled;
      shadowGroup.add(mesh);
      return mesh;
    }

    var contactShadowL = makeContactShadow();
    var contactShadowR = makeContactShadow();
    var vFootL = new THREE.Vector3();
    var vFootR = new THREE.Vector3();
    var tmpShadowPos = new THREE.Vector3();

    function updateContactShadows(floorY) {
      var groundY = floorY !== undefined ? floorY : 0;
      characterRoot.updateMatrixWorld(true);
      legL.footSocket.getWorldPosition(vFootL);
      legR.footSocket.getWorldPosition(vFootR);

      var midX = (vFootL.x + vFootR.x) * 0.5;
      var midZ = (vFootL.z + vFootR.z) * 0.5;
      var minSoleY = Math.min(vFootL.y, vFootR.y);

      // Sync footImpactPoint cleanly in characterRoot local coordinates
      tmpShadowPos.set(midX, Math.max(groundY, minSoleY), midZ);
      characterRoot.worldToLocal(tmpShadowPos);
      footImpactPoint.position.copy(tmpShadowPos);

      if (!contactShadowsEnabled) return;

      var yaw = shadowHostIsScene ? characterRoot.rotation.y : 0;

      var hL = Math.max(0, vFootL.y - groundY);
      var sL = Math.max(0.55, 1.0 - hL * 2.1);
      tmpShadowPos.set(vFootL.x, groundY + 0.0022, vFootL.z);
      if (!shadowHostIsScene) characterRoot.worldToLocal(tmpShadowPos);
      contactShadowL.position.copy(tmpShadowPos);
      contactShadowL.rotation.z = yaw;
      contactShadowL.scale.set(sL, sL, 1);
      contactShadowL.material.opacity = 0.48 * Math.exp(-hL * 14);

      var hR = Math.max(0, vFootR.y - groundY);
      var sR = Math.max(0.55, 1.0 - hR * 2.1);
      tmpShadowPos.set(vFootR.x, groundY + 0.0022, vFootR.z);
      if (!shadowHostIsScene) characterRoot.worldToLocal(tmpShadowPos);
      contactShadowR.position.copy(tmpShadowPos);
      contactShadowR.rotation.z = yaw;
      contactShadowR.scale.set(sR, sR, 1);
      contactShadowR.material.opacity = 0.48 * Math.exp(-hR * 14);
    }

    // Living animation internal timers
    var blinkTimer = 2.4;
    var blinkProgress = 0;
    var breathClock = 0;

    function update(dt, state) {
      var st = state || {};
      var delta = Math.min(Math.max(dt || 0, 0), 0.05);
      breathClock += delta;

      // 1) Natural periodic blinking
      if (st.blinking !== false) {
        blinkTimer -= delta;
        if (blinkTimer <= 0 && blinkProgress <= 0) {
          blinkProgress = 0.001;
          blinkTimer = 2.6 + Math.random() * 2.8;
        }
        if (blinkProgress > 0) {
          blinkProgress += delta / 0.15;
          if (blinkProgress >= 1) {
            blinkProgress = 0;
            for (var i = 0; i < eyeGroups.length; i++) eyeGroups[i].scale.y = 1;
          } else {
            var eyeOpen = 1 - Math.sin(blinkProgress * Math.PI) * 0.92;
            for (var j = 0; j < eyeGroups.length; j++) eyeGroups[j].scale.y = eyeOpen;
          }
        }
      }

      // 2) Subtle breathing when active (e.g. idle/paused)
      if (st.breathing) {
        var b = Math.sin(breathClock * 2.1);
        torsoGroup.scale.set(1 + b * 0.015, 1 + b * 0.010, 1 + b * 0.018);
        torsoGroup.rotation.x = 0.03 + b * 0.012;
        headGroup.rotation.x = b * 0.014;
      } else if (st.resetBreathing !== false) {
        torsoGroup.scale.set(1, 1, 1);
        headGroup.rotation.x = 0;
      }

      // 3) Sync ground contact shadows & footImpactPoint
      updateContactShadows(st.floorY !== undefined ? st.floorY : 0);
    }

    // Key Articulated Joints Map (every joint exposes .rotation.x / .y / .z)
    var joints = {
      root: characterRoot,
      pelvis: pelvisGroup,
      torso: torsoGroup,
      waist: torsoGroup,
      neck: neckGroup,
      head: headGroup,
      leftShoulder: armL.shoulder,
      rightShoulder: armR.shoulder,
      leftElbow: armL.elbow,
      rightElbow: armR.elbow,
      leftWrist: armL.wrist,
      rightWrist: armR.wrist,
      leftHip: legL.hip,
      rightHip: legR.hip,
      leftKnee: legL.knee,
      rightKnee: legR.knee,
      leftAnkle: legL.ankle,
      rightAnkle: legR.ankle
    };

    var sockets = {
      leftHandSocket: armL.handSocket,
      rightHandSocket: armR.handSocket,
      leftFootSocket: legL.footSocket,
      rightFootSocket: legR.footSocket,
      footImpactPoint: footImpactPoint
    };

    function resetPose() {
      characterRoot.position.set(0, 0, 0);
      characterRoot.rotation.set(0, 0, 0);
      pelvisGroup.position.set(0, 0.745, 0);
      pelvisGroup.rotation.set(0, 0, 0);
      torsoGroup.position.set(0, 0.052, 0);
      torsoGroup.rotation.set(0, 0, 0);
      torsoGroup.scale.set(1, 1, 1);
      neckGroup.rotation.set(0, 0, 0);
      headGroup.rotation.set(0, 0, 0);

      armL.shoulder.rotation.set(0.06, 0, -0.09);
      armR.shoulder.rotation.set(0.06, 0,  0.09);
      armL.elbow.rotation.set(-0.22, 0, 0);
      armR.elbow.rotation.set(-0.22, 0, 0);
      armL.wrist.rotation.set(0, 0, 0);
      armR.wrist.rotation.set(0, 0, 0);

      legL.hip.rotation.set(0, 0, 0);
      legR.hip.rotation.set(0, 0, 0);
      legL.knee.rotation.set(0, 0, 0);
      legR.knee.rotation.set(0, 0, 0);
      legL.ankle.rotation.set(0, 0, 0);
      legR.ankle.rotation.set(0, 0, 0);

      updateContactShadows(0);
    }

    function setJointHighlights(visible) {
      showJoints = Boolean(visible);
      for (var i = 0; i < jointMarkerGroups.length; i++) {
        jointMarkerGroups[i].visible = showJoints;
      }
    }

    function setContactShadowsVisible(visible) {
      contactShadowsEnabled = Boolean(visible);
      contactShadowL.visible = contactShadowsEnabled;
      contactShadowR.visible = contactShadowsEnabled;
    }

    function setColors(partial) {
      if (!partial) return;
      var changedJersey = false;
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (partial[k] !== undefined && partial[k] !== cfg[k]) {
          cfg[k] = partial[k];
          if (
            k === 'jerseyColor' ||
            k === 'jerseySideColor' ||
            k === 'jerseyStripeColor' ||
            k === 'jerseyAccentColor'
          ) {
            changedJersey = true;
          }
        }
      }
      if (changedJersey) {
        if (jerseyTex) jerseyTex.dispose();
        jerseyTex = buildJerseyTexture(THREE, cfg);
        jerseyMat.map = jerseyTex;
        jerseyMat.needsUpdate = true;
        jerseySolidMat.color.set(cfg.jerseyColor);
      }
      if (partial.shortsColor) shortsMat.color.set(cfg.shortsColor);
      if (partial.shortsStripeColor) shortsStripeMat.color.set(cfg.shortsStripeColor);
      if (partial.sockColor) sockMat.color.set(cfg.sockColor);
      if (partial.sockStripeColor1) sockStripeMat1.color.set(cfg.sockStripeColor1);
      if (partial.sockStripeColor2) sockStripeMat2.color.set(cfg.sockStripeColor2);
      if (partial.shoeColor) shoeUpperMat.color.set(cfg.shoeColor);
      if (partial.shoeMidsoleColor) {
        shoeMidsoleMat.color.set(cfg.shoeMidsoleColor);
        trimWhiteMat.color.set(cfg.shoeMidsoleColor);
      }
      if (partial.shoeTreadColor) shoeTreadMat.color.set(cfg.shoeTreadColor);
      if (partial.shoeAccentColor) shoeAccentMat.color.set(cfg.shoeAccentColor);
      if (partial.skinColor) skinMat.color.set(cfg.skinColor);
      if (partial.hairColor) hairMat.color.set(cfg.hairColor);
      if (partial.irisColor) irisMat.color.set(cfg.irisColor);
    }

    function dispose() {
      if (jerseyTex) jerseyTex.dispose();
      [
        skinMat, hairMat, jerseyMat, jerseySolidMat, shortsMat, shortsStripeMat,
        trimWhiteMat, sockMat, sockStripeMat1, sockStripeMat2, shoeUpperMat,
        shoeMidsoleMat, shoeTreadMat, shoeAccentMat, scleraMat, irisMat, blushMat, mouthMat
      ].forEach(function (m) {
        if (m && m.dispose) m.dispose();
      });
      if (contactShadowL.material) contactShadowL.material.dispose();
      if (contactShadowR.material) contactShadowR.material.dispose();
    }

    // Initial stance sync
    updateContactShadows(0);

    return {
      root: characterRoot,
      pelvis: pelvisGroup,
      torso: torsoGroup,
      neck: neckGroup,
      head: headGroup,
      armL: armL,
      armR: armR,
      legL: legL,
      legR: legR,
      joints: joints,
      sockets: sockets,
      rightHandSocket: armR.handSocket,
      leftHandSocket: armL.handSocket,
      leftFootSocket: legL.footSocket,
      rightFootSocket: legR.footSocket,
      footImpactPoint: footImpactPoint,
      jointMarkers: jointMarkerGroups,
      contactShadows: {
        left: contactShadowL,
        right: contactShadowR,
        group: shadowGroup,
        update: updateContactShadows
      },
      update: update,
      updateContactShadows: updateContactShadows,
      setExpression: setExpression,
      setJointHighlights: setJointHighlights,
      setContactShadowsVisible: setContactShadowsVisible,
      setColors: setColors,
      resetPose: resetPose,
      dispose: dispose
    };
  }

  rootScope.createAthleteCharacter = createAthleteCharacter;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createAthleteCharacter: createAthleteCharacter, DEFAULT_COLORS: DEFAULT_COLORS };
  }
})(typeof window !== 'undefined' ? window : globalThis);
