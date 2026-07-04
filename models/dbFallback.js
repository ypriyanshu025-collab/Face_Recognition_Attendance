const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'db.json');

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ admins: [], students: [], attendances: [] }, null, 2));
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    return { admins: [], students: [], attendances: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function generateId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

const modelKeys = {
  Admin: 'admins',
  Student: 'students',
  Attendance: 'attendances'
};

function enableFallback() {
  const models = ['Admin', 'Student', 'Attendance'];
  
  models.forEach(modelName => {
    const Model = mongoose.model(modelName);
    const dbKey = modelKeys[modelName];
    
    Model.find = function(query = {}) {
      const db = readDB();
      let list = db[dbKey] || [];
      
      const filtered = list.filter(item => {
        return Object.keys(query).every(key => {
          if (query[key] && typeof query[key] === 'object' && query[key].$in) {
            return query[key].$in.includes(item[key]);
          }
          return item[key] == query[key];
        });
      });
      
      const mockQuery = {
        select: function() { return this; },
        populate: function() {
          if (modelName === 'Attendance') {
            filtered.forEach(record => {
              const students = db.students || [];
              const student = students.find(s => s._id === record.studentId);
              if (student) {
                record.studentId = {
                  _id: student._id,
                  name: student.name,
                  roll: student.roll,
                  email: student.email,
                  department: student.department
                };
              }
            });
          }
          return this;
        },
        sort: function(sortObj) {
          if (sortObj && sortObj.date) {
            filtered.sort((a, b) => {
              const order = sortObj.date; // -1 or 1
              return order === -1 
                ? new Date(b.date).getTime() - new Date(a.date).getTime()
                : new Date(a.date).getTime() - new Date(b.date).getTime();
            });
          }
          return this;
        },
        then: function(resolve) {
          resolve(filtered);
        }
      };
      
      return mockQuery;
    };
    
    Model.findOne = async function(query = {}) {
      const db = readDB();
      const list = db[dbKey] || [];
      const found = list.find(item => {
        return Object.keys(query).every(key => item[key] == query[key]);
      });
      return found ? createDocInstance(found, Model, dbKey) : null;
    };
    
    Model.findById = async function(id) {
      const db = readDB();
      const list = db[dbKey] || [];
      const found = list.find(item => item._id === id);
      
      const mockQuery = {
        select: function() { return this; },
        then: function(resolve) {
          resolve(found ? createDocInstance(found, Model, dbKey) : null);
        }
      };
      return mockQuery;
    };
    
    Model.create = async function(docData) {
      const db = readDB();
      const newDoc = {
        _id: generateId(),
        ...docData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db[dbKey].push(newDoc);
      writeDB(db);
      return createDocInstance(newDoc, Model, dbKey);
    };
    
    Model.countDocuments = async function() {
      const db = readDB();
      return (db[dbKey] || []).length;
    };
    
    Model.findByIdAndUpdate = async function(id, update, options = {}) {
      const db = readDB();
      const list = db[dbKey] || [];
      const index = list.findIndex(item => item._id === id);
      if (index === -1) return null;
      
      let current = list[index];
      const updatedDoc = {
        ...current,
        ...(update.$set || update),
        updatedAt: new Date().toISOString()
      };
      
      list[index] = updatedDoc;
      writeDB(db);
      
      const mockQuery = {
        select: function() { return this; },
        then: function(resolve) {
          resolve(createDocInstance(updatedDoc, Model, dbKey));
        }
      };
      return mockQuery;
    };
    
    Model.findByIdAndDelete = async function(id) {
      const db = readDB();
      const list = db[dbKey] || [];
      const index = list.findIndex(item => item._id === id);
      if (index === -1) return null;
      const deleted = list.splice(index, 1)[0];
      writeDB(db);
      return deleted;
    };
  });
}

function createDocInstance(data, ModelClass, dbKey) {
  const instance = { ...data };
  Object.defineProperty(instance, 'save', {
    enumerable: false,
    value: async function() {
      const db = readDB();
      const list = db[dbKey] || [];
      const index = list.findIndex(item => item._id === this._id);
      this.updatedAt = new Date().toISOString();
      const plainObject = { ...this };
      if (index !== -1) {
        list[index] = plainObject;
      } else {
        list.push(plainObject);
      }
      writeDB(db);
      return this;
    }
  });
  return instance;
}

module.exports = { enableFallback };
