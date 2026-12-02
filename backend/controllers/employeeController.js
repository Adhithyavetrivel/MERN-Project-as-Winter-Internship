import { randomUUID } from "node:crypto";
import { email, fail, readFields, text } from "../middleware/validation.js";

const employees = [];
const fields = { name: text, email };

function findEmployee(id) {
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) fail(400, "Invalid employee ID.");
  const employee = employees.find((entry) => entry._id === id);
  if (!employee) fail(404, "Employee not found.");
  return employee;
}

function checkEmail(address, id) {
  if (address && employees.some((employee) => employee.email === address && employee._id !== id)) {
    fail(409, "Employee email already exists.");
  }
}

export function getEmployees(req, res) {
  res.json(employees);
}

export function getEmployee(req, res) {
  res.json(findEmployee(req.params.id));
}

export function addEmployee(req, res) {
  const values = readFields(req.body, fields);
  if (!values.name || !values.email) fail(400, "Name and email are required.");
  checkEmail(values.email);
  const employee = { _id: randomUUID(), ...values };
  employees.push(employee);
  res.status(201).json({ message: "Employee added successfully", employee });
}

export function updateEmployee(req, res) {
  const employee = findEmployee(req.params.id);
  const values = readFields(req.body, fields);
  checkEmail(values.email, employee._id);
  Object.assign(employee, values);
  res.json({ message: "Employee updated successfully", employee });
}

export function deleteEmployee(req, res) {
  const employee = findEmployee(req.params.id);
  employees.splice(employees.indexOf(employee), 1);
  res.json({ message: "Employee deleted successfully" });
}
